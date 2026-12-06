/**
 * 老师身份管理员审核（安全修复 PR #15 / #16）回归测试
 *
 * 纯 Node、无网络、无第三方依赖：静态校验前端审核链路、SQL 迁移的审核字段与
 * RPC 守卫、以及三端 classroom.js 的一致性，防止安全修复被后续改动回退。
 *
 * 运行：node tools/test-security.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const pub = path.resolve(root, "..", "study-hub-web");
const desk = path.join(root, "desktop", "app");
const read = (p) => fs.readFileSync(p, "utf8");
const js = read(path.join(root, "classroom.js"));
const sql = read(path.join(root, "database", "migrations", "20261128_classrooms_homework.sql"));

let passed = 0;
let failed = 0;
const ok = (cond, msg) => {
  if (cond) { passed += 1; console.log("  ✓ " + msg); }
  else { failed += 1; console.log("  ✗ " + msg); }
};

console.log("\n[1] 前端：老师身份改为申请 + 审核");
ok(js.includes("renderTeacherPending"), "存在「审核中」页面渲染函数");
ok(js.includes("老师身份审核中"), "审核中页面有明确状态提示");
ok(js.includes("申请老师身份") && js.includes("提交申请"), "注册表单改为提交申请");
ok(js.includes("申请已提交，等待管理员审核"), "提交后提示等待审核，而非直接开通");
ok(!js.includes(">开通老师身份</button>"), "旧的一键自封老师按钮已移除");
ok(/if \(!profile \|\| !profile\.approved\) return;/.test(js), "未审核时不加载班级列表");
ok(/state\.teacher\.approved \? renderTeacher\(\) : renderTeacherPending\(\)/.test(js), "页面按 approved 分流老师/审核中");
ok(js.includes('rpc("register_teacher"'), "仍通过 register_teacher 提交申请（未绕过 RPC）");
ok(js.includes("请先登录知小兜账号"), "合并后保留「知小兜」品牌文案");
ok(js.includes("申请老师身份、经管理员审核"), "登录提示与新审核流程一致");
let syntaxOK = true;
try { new vm.Script(js, { filename: "classroom.js" }); } catch (e) { syntaxOK = false; }
ok(syntaxOK, "classroom.js 可被解析（无语法错误）");

console.log("\n[2] 数据库迁移：审核字段与 RPC 守卫");
ok(/approved boolean not null default false/.test(sql), "teacher_profiles 默认未审核");
ok(/approved_at timestamptz/.test(sql), "有审核时间字段");
ok(/add column if not exists approved boolean not null default false/.test(sql), "老库升级兼容（已有老师需重新审核）");
ok(/create or replace function public\.is_approved_teacher\(/.test(sql), "存在 is_approved_teacher 判定函数");
ok(/create or replace function public\.approve_teacher\(p_user_id uuid, p_display_name text, p_school text\)/.test(sql), "approve_teacher 绑定申请时的称呼与学校");
ok(/drop function if exists public\.approve_teacher\(uuid, boolean\)/.test(sql), "清理旧签名，避免绕过审核");
ok(/create or replace function public\.revoke_teacher\(/.test(sql), "存在撤销审核函数");
ok(/pending application not found or changed since review/.test(sql), "资料变更后的旧审核会失败");
ok(sql.includes("老师资格暂停"), "被撤销的老师在学生侧隐藏自填称呼");
const guards = (sql.match(/is_approved_teacher\(auth\.uid\(\)\)/g) || []).length;
ok(guards >= 6, "关键 RPC 均有已审核守卫（实测 " + guards + " 处）");
ok(/revoke all on function public\.approve_teacher\(uuid,text,text\) from public, anon, authenticated/.test(sql), "审核函数不对普通用户开放");
ok(/revoke all on function public\.is_approved_teacher\(uuid\) from public, anon, authenticated/.test(sql), "判定函数不对普通用户开放");

console.log("\n[2b] WorkBuddy 云适配版迁移（线上实际执行的版本）");
const wbPath = path.join(root, "database", "migrations", "20261128_classrooms_homework.workbuddy.sql");
ok(fs.existsSync(wbPath), "存在 WorkBuddy 云适配版迁移文件");
if (fs.existsSync(wbPath)) {
  const wb = read(wbPath);
  ok(/user_id text primary key/.test(wb), "用户标识列改为 text（auth.uid() 返回 text）");
  ok(!/user_id uuid|references auth\.users/.test(wb.split(/\r?\n/).filter((l) => !/^\s*--/.test(l)).join("\n")), "SQL 中已移除 auth.users 外键");
  ok(/create or replace function public\.approve_teacher\(p_user_id text,/.test(wb), "审核函数参数同步改为 text");
  ok(/grant execute on function public\.approve_teacher\(text,text,text\) to service_role/.test(wb), "管理员函数仅授权 service_role");
  ok((wb.match(/is_approved_teacher\(auth\.uid\(\)\)/g) || []).length >= 6, "适配版保留全部 6 处 RPC 守卫");
  ok((wb.match(/approved/g) || []).length >= 20, "适配版保留审核字段与升级兼容语句");
  ok(wb.includes("老师资格暂停"), "适配版保留撤销后的学生侧隐藏称呼");
}

console.log("\n[3] 三端一致性与缓存登记");
const srcVersion = (read(path.join(root, "index.html")).match(/const APP_VERSION = "([^"]+)"/) || [])[1];
for (const [label, dir] of [["发布副本", pub], ["桌面副本", desk]]) {
  const other = path.join(dir, "classroom.js");
  ok(fs.existsSync(other) && read(other) === js, label + " classroom.js 与源码逐字节一致");
  const sw = read(path.join(dir, "sw.js"));
  ok(sw.includes('"./classroom.js"'), label + " 缓存清单登记了 classroom.js");
  const html = read(path.join(dir, "index.html"));
  ok(Boolean(srcVersion) && html.includes('const APP_VERSION = "' + srcVersion + '"'),
    label + " APP_VERSION 与源码一致（" + srcVersion + "）");
}

console.log("\n══════════════════════════════════════════════");
console.log("通过 " + passed + " / " + (passed + failed));
if (failed) { console.log("失败 " + failed + " 项"); process.exit(1); }
console.log("全部通过 ✅");
