/**
 * 语文专区（生字 / 生词本）+ 每日科普模块回归测试
 *
 * 纯 Node、无网络、无第三方依赖：用极简 DOM 模拟器把两个外挂 IIFE 真跑一遍，
 * 覆盖生词收录 / 手动添加 / 巩固标记 / 移出 / 搜索 / 年级隔离 / 坏档兼容 / 转义，
 * 以及每日科普的挂载与换一条。
 *
 * 运行：node tools/test-chinese.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
let passed = 0;
let failed = 0;
const ok = (cond, msg) => {
  if (cond) { passed += 1; console.log("  ✓ " + msg); }
  else { failed += 1; console.log("  ✗ " + msg); }
};

/* ---------------- 极简 DOM ---------------- */
class ClassList {
  constructor() { this.set = new Set(); }
  add(n) { this.set.add(n); }
  remove(n) { this.set.delete(n); }
  toggle(n, force) {
    const on = force === undefined ? !this.set.has(n) : Boolean(force);
    if (on) this.set.add(n); else this.set.delete(n);
    return on;
  }
  contains(n) { return this.set.has(n); }
}

class El {
  constructor(tag, doc, id) {
    this.tagName = String(tag || "div").toUpperCase();
    this.ownerDocument = doc;
    this.id = id || "";
    this.className = "";
    this.dataset = {};
    this.classList = new ClassList();
    this.listeners = new Map();
    this.attributes = new Map();
    this.children = [];
    this._innerHTML = "";
    this._textContent = "";
    this.value = "";
    this.hidden = false;
    this.parentNode = null;
    this.nextSibling = null;
    this._workbench = null;
    this._factCard = null;
    if (id) this.setAttribute("id", id);
  }
  setAttribute(k, v) { this.attributes.set(k, String(v)); if (k === "id") this.id = String(v); }
  getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null; }
  hasAttribute(k) { return this.attributes.has(k); }
  set innerHTML(v) { this._innerHTML = String(v); }
  get innerHTML() { return this._innerHTML; }
  set textContent(v) { this._textContent = String(v); }
  get textContent() { return this._textContent; }
  appendChild(child) { this.children.push(child); child.parentNode = this; return child; }
  insertBefore(child) { this.children.push(child); child.parentNode = this; this._factCard = child; return child; }
  remove() {}
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatch(type, event) {
    (this.listeners.get(type) || []).forEach((fn) => fn(event || { target: null, preventDefault() {} }));
  }
  querySelector(sel) {
    if (sel === ".wl-workbench") return this._workbench;
    if (sel === ".wl-fact-card") return this._factCard;
    return null;
  }
  querySelectorAll() { return []; }
  closest() { return null; }
}

const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);

class Doc {
  constructor() {
    this.readyState = "complete";
    this.title = "";
    this.listeners = new Map();
    this.registry = new Map();
    this.head = new El("head", this);
    this.body = new El("body", this);
    ids.forEach((id) => {
      const el = new El("div", this, id);
      this.registry.set(id, el);
    });
    this.termButtons = ["上", "下"].map((termName) => {
      const btn = new El("button", this);
      btn.dataset.cnTerm = termName;
      return btn;
    });
    const view = this.registry.get("view-dashboard");
    const workbench = new El("section", this);
    workbench.className = "wl-workbench";
    workbench.parentNode = view;
    view._workbench = workbench;
  }
  querySelector(sel) {
    if (typeof sel !== "string") return null;
    if (sel.startsWith("#")) return this.registry.get(sel.slice(1)) || null;
    return null;
  }
  querySelectorAll(sel) {
    if (sel === "[data-cn-tab]") {
      return ["characters", "sentences", "practice", "vocab"].map((name) => {
        const b = new El("button", this);
        b.dataset.cnTab = name;
        return b;
      });
    }
    if (sel === "[data-cn-practice]") {
      return ["write", "quiz"].map((name) => {
        const b = new El("button", this);
        b.dataset.cnPractice = name;
        return b;
      });
    }
    if (sel === "[data-cn-term]") return this.termButtons;
    return [];
  }
  createElement(tag) { return new El(tag, this); }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatch(type, event) {
    (this.listeners.get(type) || []).forEach((fn) => fn(event || { target: null, preventDefault() {} }));
  }
}

const document = new Doc();
const storage = new Map();
const localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
  key: (i) => [...storage.keys()][i] || null,
  get length() { return storage.size; }
};
const errors = [];
const windowObj = {
  document,
  location: { hash: "#/chinese" },
  localStorage,
  speechSynthesis: { cancel() {}, speak() {} },
  SpeechSynthesisUtterance: function (text) { this.text = text; },
  addEventListener() {},
  setTimeout: (fn) => { try { fn(); } catch (e) { errors.push("setTimeout: " + e.message); } return 1; },
  console
};
windowObj.window = windowObj;
windowObj.self = windowObj;

const context = vm.createContext({
  window: windowObj,
  document,
  localStorage,
  location: windowObj.location,
  setTimeout: windowObj.setTimeout,
  console: { log() {}, warn() {}, error: (...a) => errors.push(a.join(" ")) },
  Math, Date, JSON, Object, Array, String, Number, Boolean, Set, Map, Promise, Error, RegExp,
  isNaN, parseInt, parseFloat
});

/* ---------------- 载入模块 ---------------- */
function load(file) {
  const code = fs.readFileSync(path.join(root, file), "utf8");
  vm.runInContext(code, context, { filename: file, timeout: 5000 });
}
const $ = (id) => document.registry.get(id);
const click = (map) => document.dispatch("click", {
  target: { closest: (sel) => map[sel] || null },
  preventDefault() {}
});
const savedOf = (grade) => {
  try { return JSON.parse(localStorage.getItem("wordlearn.chinese.v1.g" + grade) || "{}"); }
  catch (_) { return {}; }
};

console.log("\n[1] 模块加载");
let loadOk = true;
try {
  load("books-cn.js"); load("words-tzcn-a.js"); load("words-tzcn-b.js");
  load("chinese-zone.js"); load("daily-fact.js");
}
catch (e) { loadOk = false; console.log("  加载异常：" + e.message + "\n" + (e.stack || "").split("\n").slice(0, 4).join("\n")); }
ok(loadOk, "语文教材数据 / chinese-zone.js / daily-fact.js 都能执行，无运行时异常");
ok(typeof windowObj.renderChineseZone === "function", "语文专区已挂载 renderChineseZone");

console.log("\n[2] 生字卡与一键收词");
const grid = $("cnCharacterGrid");
ok((grid.innerHTML.match(/cn-char-card/g) || []).length === 16, "一年级渲染 16 张生字卡");
click({ "[data-cn-vocab]": { dataset: { cnVocab: "天空" } } });
ok(savedOf(1).vocab.some((v) => v.w === "天空"), "点「＋ 生词」把组词收进生词本");
ok(grid.innerHTML.includes("✓ 生词本"), "卡片按钮变成「✓ 生词本」");
click({ "[data-cn-vocab]": { dataset: { cnVocab: "天空" } } });
ok(!savedOf(1).vocab.some((v) => v.w === "天空"), "再点一次可取消收录（toggle）");
click({ "[data-cn-vocab]": { dataset: { cnVocab: "天空" } } });

console.log("\n[3] 手动添加生词与输入校验");
$("cnVocabWord").value = "涟漪";
$("cnVocabPinyin").value = "lián yī";
$("cnVocabExample").value = "湖面泛起涟漪。";
click({ "#cnVocabAdd": {} });
ok(savedOf(1).vocab.some((v) => v.w === "涟漪" && v.pinyin === "lián yī"), "自定义词语 + 拼音 + 例句写进生词本");
ok($("cnVocabNote").textContent.includes("已收进生词本"), "给出成功提示");
ok($("cnVocabWord").value === "", "添加后输入框已清空");
const beforeInvalid = savedOf(1).vocab.length;
$("cnVocabWord").value = "abc123";
click({ "#cnVocabAdd": {} });
ok(savedOf(1).vocab.length === beforeInvalid, "非汉字输入被拒绝");
$("cnVocabWord").value = "涟漪";
click({ "#cnVocabAdd": {} });
ok(savedOf(1).vocab.length === beforeInvalid, "重复词语不会重复收录");
ok($("cnVocabNote").textContent.includes("已经在生词本"), "重复时给出提示");

console.log("\n[4] 生词本标签页、搜索与状态");
click({ "[data-cn-tab]": { dataset: { cnTab: "vocab" } } });
ok($("cnVocab").hidden === false && $("cnCharacters").hidden === true, "切到生词本标签，其他面板隐藏");
ok($("cnVocabList").innerHTML.includes("涟漪") && $("cnVocabList").innerHTML.includes("天空"), "生词本列出两条记录");
ok($("cnCount").textContent.includes("生词本 2 个"), "计数显示生词本总数");
$("cnSearch").value = "涟";
document.dispatch("input", { target: { id: "cnSearch" }, preventDefault() {} });
ok($("cnVocabList").innerHTML.includes("涟漪") && !$("cnVocabList").innerHTML.includes("天空"), "搜索框对生词本生效");
$("cnSearch").value = "";
document.dispatch("input", { target: { id: "cnSearch" }, preventDefault() {} });
click({ "[data-cn-vdone]": { dataset: { cnVdone: "涟漪" } } });
ok(savedOf(1).vocab.find((v) => v.w === "涟漪").done === true, "「已会了」标记已掌握");
click({ "[data-cn-vdone]": { dataset: { cnVdone: "涟漪" } } });
ok(savedOf(1).vocab.find((v) => v.w === "涟漪").done === false, "「再巩固」可取消掌握标记");
click({ "[data-cn-vdel]": { dataset: { cnVdel: "涟漪" } } });
ok(!savedOf(1).vocab.some((v) => v.w === "涟漪"), "「移出」从生词本删除");

console.log("\n[4.5] 生字闯关测验");
click({ "[data-cn-tab]": { dataset: { cnTab: "practice" } } });
ok($("cnPracticeWrite").hidden === false && $("cnPracticeQuiz").hidden === true, "仿写练习默认显示写句子模式");
click({ "[data-cn-practice]": { dataset: { cnPractice: "quiz" } } });
ok($("cnPracticeQuiz").hidden === false && $("cnPracticeWrite").hidden === true, "切换到生字闯关模式");
ok($("cnQuizMeta").textContent.includes("第 1 / 10 题"), "闯关生成 10 道题");
ok((($("cnQuizOptions").innerHTML.match(/data-cn-quiz-option/g) || []).length) >= 2, "每题至少两个选项");
const answerCurrentCorrectly = () => {
  click({ "[data-cn-quiz-option]": { dataset: { cnQuizOption: "0" } } });
  const html = $("cnQuizOptions").innerHTML;
  const right = html.match(/class="cn-quiz-option right"[^>]*data-cn-quiz-option="(\d+)"/);
  if (right) click({ "[data-cn-quiz-option]": { dataset: { cnQuizOption: right[1] } } });
};
for (let i = 0; i < 10; i += 1) {
  answerCurrentCorrectly();
  click({ "#cnQuizNext": {} });
}
ok($("cnQuizMeta").textContent.includes("本次得分 10 / 10"), "全部答对后显示满分成绩");
const quizStats = savedOf(1).quiz || {};
ok(quizStats.plays === 1 && quizStats.best === 10 && quizStats.correct === 10 && quizStats.total === 10, "闯关成绩写入年级存档");
click({ "[data-cn-tab]": { dataset: { cnTab: "vocab" } } });

console.log("\n[4.6] 生字详情页");
click({ ".cn-char-card": { dataset: { cnChar: "天" } } });
ok(windowObj.location.hash === "#/chinese/char?c=" + encodeURIComponent("天") + "&g=1", "点生字卡跳转到详情页路由");
ok(typeof windowObj.renderChineseCharPage === "function", "详情页渲染函数已挂载");
windowObj.renderChineseCharPage("天", "1");
ok($("cnpChar").textContent === "天" && $("cnpPinyin").textContent === "tiān", "详情页显示汉字与拼音");
ok($("cnpRadical").textContent === "大" && $("cnpWord").textContent === "天空", "详情页显示部首与组词");
ok($("cnpMain").hidden === false, "详情页主区域可见");
windowObj.renderChineseCharPage("不存在", "1");
ok($("cnpEmpty").hidden === false && $("cnpMain").hidden === true, "未收录的字显示空状态");
windowObj.renderChineseCharPage("天", "1");
$("cnpMaster").dispatch("click");
ok(savedOf(1).mastered.includes("天"), "详情页「标记认识」写入年级档案");
$("cnpMaster").dispatch("click");
ok(!savedOf(1).mastered.includes("天"), "详情页可取消「已认识」");

console.log("\n[5] 年级隔离 / 坏档兼容 / 转义");
$("gradeSelect").value = "2";
windowObj.renderChineseZone();
ok(!savedOf(2).vocab || savedOf(2).vocab.length === 0, "二年级是独立档案，看不到一年级的生词");
$("gradeSelect").value = "1";
windowObj.renderChineseZone();
ok(savedOf(1).vocab.some((v) => v.w === "天空"), "切回一年级记录仍在");
localStorage.setItem("wordlearn.chinese.v1.g1", '{"mastered":"bad","sentences":null,"vocab":null}');
let badOk = true;
try { windowObj.renderChineseZone(); } catch (e) { badOk = false; }
ok(badOk, "坏档 / 缺字段不会让页面崩溃");
ok($("cnVocabList").innerHTML.includes("生词本还是空的"), "坏档后按空状态渲染，不残留坏数据");
localStorage.setItem("wordlearn.chinese.v1.g1", JSON.stringify({
  mastered: [], sentences: [], vocab: [{ w: "<b>危险</b>", pinyin: "", example: "<script>x</script>", done: false }]
}));
click({ "[data-cn-tab]": { dataset: { cnTab: "vocab" } } });
windowObj.renderChineseZone();
const vocabHtml = $("cnVocabList").innerHTML;
ok(vocabHtml.includes("&lt;b&gt;") && !vocabHtml.includes("<b>危险</b>"), "词条文本经过 HTML 转义");
ok(!vocabHtml.includes("<script>"), "例句里的脚本标签被转义，不会注入");

console.log("\n[6] 每日科普模块");
const view = $("view-dashboard");
ok(Boolean(view._factCard), "卡片已挂到仪表盘工作台之后");
ok((view._factCard.innerHTML || "").includes("每日小知识"), "卡片渲染出科普内容");
const firstHtml = view._factCard.innerHTML;
const refreshBtn = { hasAttribute: (a) => a === "data-fact-refresh" };
view._factCard.dispatch("click", {
  target: { closest: (sel) => (sel === "button" ? refreshBtn : null) },
  preventDefault() {}
});
ok(view._factCard.innerHTML !== firstHtml, "点「换一个」切换了科普内容");
const factStore = JSON.parse(localStorage.getItem("wordlearn_daily_fact_v1") || "{}");
ok(Array.isArray(factStore.viewed) && factStore.viewed.length > 0, "浏览历史已写入本地存储");
ok(errors.length === 0, "运行期间没有 console.error / 回调异常");

console.log("\n[7] 静态一致性（语文备份链路）");
const src = fs.readFileSync(path.join(root, "index.html"), "utf8");
ok(src.includes('const CHINESE_KEY_PREFIX = "wordlearn.chinese.v1."'), "语文存档键前缀已定义");
ok(/key\.indexOf\(CHINESE_KEY_PREFIX\) !== 0\) continue/.test(src), "导出备份会带上语文档案");
ok(/Object\.keys\(payload\.profiles\)[\s\S]{0,200}CHINESE_KEY_PREFIX/.test(src), "导入备份会恢复语文档案");
ok(/doomed\.push\(key\)[\s\S]{0,120}CHINESE_KEY_PREFIX/.test(src) || /CHINESE_KEY_PREFIX\) === 0\) doomed/.test(src), "换账号清理会清掉语文档案");

console.log("\n[8] 语文教材《涂重点》与上下册切换");
const book = windowObj.CN_BOOKS && windowObj.CN_BOOKS[0];
const tzUnits = [].concat(windowObj.TZCN_UNITS_A || [], windowObj.TZCN_UNITS_B || []);
ok(Boolean(book) && book.id === "tuzhongdian", "语文教材元数据已注册「涂重点」");
ok(Boolean(book) && book.grade === 5 && book.term === "上", "教材标注五年级上册");
ok(tzUnits.length === 8, "生字数据分 8 个真实单元");
ok(tzUnits.reduce((n, u) => n + u.lessons.length, 0) === 25, "目录覆盖 25 篇课文");
ok(Boolean(book) && tzUnits.reduce((n, u) => n + u.words.length, 0) === book.chars, "写字表一类生字数量与元数据一致");
ok(tzUnits.every((u) => u.theme && u.focus && u.lessons.length && u.words.length), "每个单元都有主题、学习要点、课文与生字");
ok(tzUnits.every((u) => u.words.every((w) => w.length === 6 && w[0] && w[1] && w[2] && w[3] && w[5])), "每个生字都有字 / 拼音 / 部首 / 组词 / 课文出处");
ok(Boolean(book) && book.outline.length === 8 && book.outline.every((o, i) => o.unit === i + 1 && o.theme === tzUnits[i].theme), "教材 outline 与生字分片逐单元对齐");

const swSrc = fs.readFileSync(path.join(root, "sw.js"), "utf8");
["books-cn.js", "words-tzcn-a.js", "words-tzcn-b.js"].forEach((file) => {
  ok(html.includes('<script src="' + file + '"></script>'), "index.html 加载 " + file);
  ok(swSrc.includes('"./' + file + '"'), "Service Worker 预缓存 " + file);
});
ok(html.includes('data-cn-term="上"') && html.includes('data-cn-term="下"'), "左下角有上册 / 下册切换按钮");

click({ "[data-cn-tab]": { dataset: { cnTab: "characters" } } });
$("gradeSelect").value = "5";
localStorage.setItem("wordlearn.chinese.term.v1", "上");
windowObj.renderChineseZone();
const bookGrid = $("cnCharacterGrid").innerHTML;
ok((bookGrid.match(/cn-char-card/g) || []).length === book.chars, "五年级上册渲染教材全部一类生字");
ok($("cnUnitBar").innerHTML.includes("万物有灵") && $("cnUnitBar").innerHTML.includes("读书明智"), "单元栏显示真实单元主题而非每 8 字切分");
ok($("chineseGradeNote").textContent.includes("涂重点") && $("chineseGradeNote").textContent.includes("8 单元 / 25 课"), "顶部标注教材名与规模");
ok($("cnUnitNote").textContent.includes("涂重点"), "单元提示说明教材来源");
ok($("cnDisclaimer").textContent.includes("写字表"), "内容说明标注生字来自写字表");
ok(bookGrid.includes("课文："), "教材生字卡显示课文出处，不编造例句");
ok($("cnCount").textContent.includes("/" + book.chars + " 字"), "计数以教材字表为准");

click({ "[data-cn-unit]": { dataset: { cnUnit: "0" } } });
ok(($("cnCharacterGrid").innerHTML.match(/cn-char-card/g) || []).length === tzUnits[0].words.length, "切到第一单元只显示该单元生字");
ok($("cnUnitNote").textContent.includes("桂花雨"), "单元提示列出本单元课文");
click({ "[data-cn-unit]": { dataset: { cnUnit: "-1" } } });

click({ "[data-cn-term]": { dataset: { cnTerm: "下" } } });
ok(localStorage.getItem("wordlearn.chinese.term.v1") === "下", "册次写入本地存储");
ok(($("cnCharacterGrid").innerHTML.match(/cn-char-card/g) || []).length === 16, "下册回到通用同步示例 16 字");
ok($("chineseGradeNote").textContent.includes("下册"), "顶部标注下册");
ok($("cnDisclaimer").textContent.includes("暂无配套教材"), "下册如实说明暂无配套教材");
ok(document.termButtons.find((b) => b.dataset.cnTerm === "下").classList.contains("active"), "下册按钮高亮");

click({ "[data-cn-term]": { dataset: { cnTerm: "上" } } });
ok(($("cnCharacterGrid").innerHTML.match(/cn-char-card/g) || []).length === book.chars, "切回上册恢复教材生字");
ok(document.termButtons.find((b) => b.dataset.cnTerm === "上").classList.contains("active"), "上册按钮高亮");

windowObj.renderChineseCharPage("欣", "5");
ok($("cnpChar").textContent === "欣", "生字详情页能打开教材写字表里的字");
ok($("cnpExample").textContent.includes("课文："), "详情页展示课文出处");
ok(errors.length === 0, "教材与册次切换全程无 console.error / 异常");

console.log("\n══════════════════════════════════════════════");
console.log("通过 " + passed + " / " + (passed + failed));
if (failed) { console.log("失败 " + failed + " 项"); process.exit(1); }
console.log("全部通过 ✅");
