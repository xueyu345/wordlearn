/* 班级试卷：老师从共享题库（英语词库 + 数学题库）给全班统一组卷，
 * 学生在线作答、自动判分，成绩（总分 + 每题对错）回传给老师。
 * 数据全部走 classroom 那套 SECURITY DEFINER RPC（见 database/migrations/20261129_class_papers.sql）。
 * 试卷本体以 payload(jsonb) 存云端，学生端拿到后交给错题试卷的作答界面（#/paper）。
 */
(function () {
"use strict";
const $ = (selector, root) => (root || document).querySelector(selector);
const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[ch]));

const css = [
".wl-cp-tabs{display:flex;gap:6px;padding:5px;border:1px solid var(--line);border-radius:99px;background:var(--surface);width:max-content;max-width:100%}",
".wl-cp-tab{min-height:38px;padding:0 18px;border:0;border-radius:99px;background:transparent;color:var(--muted);font-size:13px;font-weight:900;cursor:pointer}",
".wl-cp-tab[aria-selected=true]{background:linear-gradient(135deg,var(--blue),#8C79E8);color:#fff}",
".wl-cp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}",
".wl-cp-form{display:flex;flex-direction:column;gap:4px;margin-top:12px}",
".wl-cp-form label{margin-top:8px;color:var(--muted);font-size:11px;font-weight:800}",
".wl-cp-form input,.wl-cp-form select{width:100%;min-height:40px;padding:8px 11px;border:1px solid var(--line);border-radius:11px;background:#fff;color:var(--ink);font:inherit;font-size:13px}",
".wl-cp-block{margin-top:14px;padding:13px;border:1px solid var(--line);border-radius:15px;background:#FFFCF8}",
".wl-cp-block.is-off{opacity:.5}",
".wl-cp-block h3{font-size:13px;margin:0 0 4px}",
".wl-cp-block .wl-cp-sub{margin:0 0 8px;color:var(--muted);font-size:11px;line-height:1.6}",
".wl-cp-row{display:flex;gap:10px;flex-wrap:wrap}.wl-cp-row>*{flex:1 1 150px}",
".wl-cp-preview{margin-top:12px;max-height:340px;overflow:auto;border:1px solid var(--line);border-radius:14px;background:#fff}",
".wl-cp-preview .wl-cp-pv-sec{padding:10px 12px;border-bottom:1px solid var(--line)}",
".wl-cp-preview .wl-cp-pv-sec:last-child{border-bottom:0}",
".wl-cp-preview .wl-cp-pv-title{font-size:12.5px;font-weight:900;color:var(--ink)}",
".wl-cp-preview .wl-cp-pv-item{display:flex;gap:8px;padding:7px 0;border-top:1px dashed var(--line);font-size:12px;line-height:1.6}",
".wl-cp-preview .wl-cp-pv-num{flex:0 0 26px;color:var(--muted);font-weight:800}",
".wl-cp-preview .wl-cp-pv-stem{flex:1;min-width:0;color:var(--ink)}",
".wl-cp-preview .wl-cp-pv-ans{flex:0 0 auto;color:#23824D;font-weight:800}",
".wl-cp-marks{display:inline-flex;gap:2px;flex-wrap:wrap;max-width:340px}",
".wl-cp-marks i{font-style:normal;font-size:11px;padding:1px 4px;border-radius:6px;background:#F2F0FF;color:#5C4B91}",
".wl-cp-marks i.ok{background:#E9F8EF;color:#23824D}.wl-cp-marks i.no{background:#FFF0EC;color:#A33D2A}.wl-cp-marks i.none{background:#F6F4EF;color:#B9AE9C}",
"@media(max-width:760px){.wl-cp-grid{grid-template-columns:1fr}}"
].join("");

const GRADES = ["一","二","三","四","五","六"];
const gradeLabel = grade => GRADES[Number(grade) - 1] ? GRADES[Number(grade) - 1] + "年级" : "";
const fmtDate = value => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return (d.getMonth() + 1) + "月" + d.getDate() + "日";
};
const todayIso = () => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};

const COUNT_OPTIONS = [[5,"5 题"],[10,"10 题"],[15,"15 题"],[20,"20 题"],[30,"30 题"]];
const MODE_OPTIONS = [["zh2en","中译英（给中文写单词）"],["en2zh","英译中（给单词写意思）"],["mix","两种混合"]];
const CN_NUM = ["一","二"];

const state = {
  role: "student",
  teacher: undefined,
  teacherClasses: [],
  myClasses: [],
  selectedTeacherClass: null,
  selectedStudentClass: null,
  papers: [],
  submissions: null,       // { paperId, rows, payload }
  preview: null,           // 组卷预览 { payload, total }
  message: null,
  loading: false
};

const bridge = () => window.WordlearnStudyGroups || null;
const signedIn = () => {
  const b = bridge();
  return Boolean(b && b.getUser && b.getUser());
};

async function rpc(name, args) {
  const b = bridge();
  const client = b && b.cloud;
  if (!client || !client.auth || !client.database) throw new Error("云服务尚未准备好，请刷新页面后重试");
  const session = await client.auth.getSession();
  if (session.error || !session.data || !session.data.session) throw new Error("请先登录 Wordlearn 账号");
  const result = await client.database.rpc(name, args || {});
  if (result.error) throw result.error;
  return result.data;
}
const errorText = error => {
  const text = error && (error.message || error.details || error.hint);
  return text ? String(text).replace(/^.*?:\s*/, "") : "操作暂时未能完成，请稍后重试";
};
const rows = data => (Array.isArray(data) ? data : data ? [data] : []);
const toast = message => {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
};

function root() { return $("#classPaperRoot"); }

function setMessage(text, error) {
  state.message = text ? { text, error: Boolean(error) } : null;
  const node = $("[data-cp-msg]", root());
  if (!node) return;
  node.hidden = !state.message;
  node.className = "wl-cr-msg" + (state.message && state.message.error ? " error" : "");
  node.textContent = state.message ? state.message.text : "";
}

function shell(inner) {
  const node = root();
  if (!node) return;
  node.innerHTML =
    '<div class="wl-cp-tabs" role="tablist" aria-label="选择身份">' +
      '<button class="wl-cp-tab" type="button" role="tab" data-cp-role="student" aria-selected="' + (state.role === "student") + '">我是学生</button>' +
      '<button class="wl-cp-tab" type="button" role="tab" data-cp-role="teacher" aria-selected="' + (state.role === "teacher") + '">我是老师</button>' +
    "</div>" +
    '<div class="wl-cr-msg' + (state.message && state.message.error ? " error" : "") + '" data-cp-msg role="status"' + (state.message ? "" : " hidden") + ">" +
      esc(state.message ? state.message.text : "") + "</div>" +
    inner;
}

function renderSignedOut() {
  shell(
    '<section class="wl-cr-card"><h2>先登录账号</h2>' +
    "<p>老师登录后可以给班级统一发试卷；学生登录并加入班级后，就能在线做卷、自动判分，成绩会回传给老师。</p>" +
    '<button class="wl-cr-primary" type="button" data-cp-login>登录 / 注册</button></section>'
  );
}

function renderLoading(text) {
  shell('<div class="wl-cr-empty">' + esc(text || "正在加载…") + "</div>");
}

function paperMeta(p) {
  const parts = [];
  if (p.my_submitted_at) {
    parts.push('<span class="wl-cr-tag done">已交卷 ' + esc(p.my_right) + "/" + esc(p.my_judged) + " 题</span>");
  } else if (p.due_on && p.due_on < todayIso()) {
    parts.push('<span class="wl-cr-tag late">已过截止</span>');
  } else {
    parts.push('<span class="wl-cr-tag">待完成</span>');
  }
  const due = p.due_on ? "截止 " + fmtDate(p.due_on) : "不限截止日期";
  return parts.join("") + "<small>" + esc(due) + " · 共 " + esc(p.total) + " 题 · 发布于 " + esc(fmtDate(p.created_at)) + "</small>";
}

/* ---------------- 组卷（老师端共用） ---------------- */

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = out[i]; out[i] = out[j]; out[j] = t;
  }
  return out;
}
function take(list, count) {
  const limit = Number(count) || 0;
  if (!limit || limit >= list.length) return list.slice();
  return list.slice(0, limit);
}

// 英语：从选中的单元（或该年级+教材全部单元）里抽词，题型与错题试卷一致
function buildEnItems(grade, bookId, unitId, mode, count) {
  const b = bridge();
  if (!b || !b.listUnits) return [];
  const units = b.listUnits(grade, bookId) || [];
  const picked = unitId ? units.filter(u => u.id === unitId) : units;
  const pool = picked.reduce((list, u) => list.concat(u.words || []), []);
  if (!pool.length) return [];
  const words = take(shuffle(pool), count);
  return words.map((word, index) => {
    const kind = mode === "mix" ? (index % 2 === 0 ? "zh2en" : "en2zh") : mode;
    return {
      kind: "en",
      mode: kind,
      refId: word.id || "",
      stem: kind === "zh2en" ? (word.zh || "") : (word.w || ""),
      tag: (kind === "zh2en" ? "中译英" : "英译中") + (word.ipa ? " · " + word.ipa : ""),
      tip: word.ipa || "",
      images: [],
      answer: kind === "zh2en" ? (word.w || "") : (word.zh || ""),
      gradable: true
    };
  });
}

// 数学：题库现场生成，发卷时把题目快照进 payload（学生端不再重新生成）
function buildMathItems(grade, bookId, kp, count) {
  const bank = window.MathProblemBank;
  if (!bank || typeof bank.makeSet !== "function") return [];
  const items = bank.makeSet({ grade: grade, kp: kp || "", count: count }) || [];
  return items.map((item) => ({
    kind: "math",
    refId: "",
    stem: item.q || "",
    tag: [kp || item.kp || item.topicName || "数学", item.type].filter(Boolean).join(" · "),
    tip: "",
    images: [],
    answer: item.a || "",
    accept: (item.accept || [item.a]).map(String),
    gradable: Boolean(item.a)
  }));
}

// 读表单 → 生成 payload；两边都没勾或没题时返回 null
function buildSpec() {
  const useMath = $("#cpUseMath", root());
  const useEn = $("#cpUseEn", root());
  const cls = state.teacherClasses.find(c => c.classroom_id === state.selectedTeacherClass);
  if (!cls) return null;
  const sections = [];

  if (useMath && useMath.checked) {
    const items = buildMathItems(cls.grade, $("#cpMathBook", root()).value,
      $("#cpMathKp", root()).value, $("#cpMathCount", root()).value);
    if (items.length) {
      sections.push({
        title: "数学练习",
        note: "写出完整过程和答案，交卷后自动判分。",
        items: items
      });
    }
  }
  if (useEn && useEn.checked) {
    const items = buildEnItems(cls.grade, $("#cpEnBook", root()).value,
      $("#cpEnUnit", root()).value, $("#cpEnMode", root()).value, $("#cpEnCount", root()).value);
    if (items.length) {
      sections.push({
        title: "英语单词",
        note: "看提示写出单词或意思，交卷后自动判分。",
        items: items
      });
    }
  }
  if (!sections.length) return null;

  const total = sections.reduce((sum, sec) => sum + sec.items.length, 0);
  sections.forEach((sec, index) => { sec.title = (CN_NUM[index] || (index + 1)) + "、" + sec.title; });
  return { version: 1, total: total, sections: sections };
}

function previewHtml(spec) {
  if (!spec) return '<div class="wl-cr-empty">没有可出的题，调整一下条件再试。</div>';
  let cursor = 0;
  const body = spec.sections.map(sec => {
    const items = sec.items.map(item => {
      cursor += 1;
      return '<div class="wl-cp-pv-item"><span class="wl-cp-pv-num">' + cursor + "</span>" +
        '<span class="wl-cp-pv-stem">' + esc(item.stem) +
        (item.tag ? ' <small style="color:var(--muted)">' + esc(item.tag) + "</small>" : "") + "</span>" +
        '<span class="wl-cp-pv-ans">' + esc(item.answer || "") + "</span></div>";
    }).join("");
    return '<div class="wl-cp-pv-sec"><div class="wl-cp-pv-title">' + esc(sec.title) +
      ' <small style="color:var(--muted);font-weight:400">（' + sec.items.length + " 题）</small></div>" + items + "</div>";
  }).join("");
  return '<div class="wl-cp-preview">' + body + "</div>" +
    '<p class="wl-cr-sub" style="margin-top:8px">预览共 ' + spec.total + " 题，确认无误后点「发布试卷」。学生端拿到的是同一份题目。</p>";
}

/* ---------------- 学生 ---------------- */

function renderStudent() {
  const classes = state.myClasses;
  const current = classes.find(c => c.classroom_id === state.selectedStudentClass) || null;
  const classList = classes.length
    ? classes.map(c =>
        '<div class="wl-cr-item selectable' + (current && current.classroom_id === c.classroom_id ? " active" : "") +
        '" role="button" tabindex="0" data-cp-pick-student="' + esc(c.classroom_id) + '"><div class="wl-cr-body"><strong>' + esc(c.classroom_name) +
        "</strong><small>" + esc(gradeLabel(c.grade)) + " · " + esc(c.teacher_name) + " 老师 · 我叫 " + esc(c.nickname) + "</small></div>" +
        (Number(c.pending_count) > 0 ? '<span class="wl-cr-tag late">待完成 ' + esc(c.pending_count) + "</span>" : '<span class="wl-cr-tag done">全部完成</span>') +
        "</div>").join("")
    : '<div class="wl-cr-empty">还没有加入班级。到「班级作业」页输入老师给的 6 位班级码加入后，就能收到老师发的试卷。</div>';

  let detail = "";
  if (current) {
    const list = state.papers.length
      ? state.papers.map(p =>
          '<div class="wl-cr-item"><div class="wl-cr-body"><strong>' + esc(p.title) + "</strong>" + paperMeta(p) +
          (p.my_submitted_at ? "<small>" + esc(fmtDate(p.my_submitted_at)) + " 已交卷</small>" : "") +
          '</div><div class="wl-cr-actions">' +
          (p.my_submitted_at
            ? '<button class="wl-cr-ghost danger" type="button" data-cp-withdraw="' + esc(p.paper_id) + '">撤回成绩</button>'
            : "") +
          '<button class="wl-cr-primary" type="button" data-cp-take="' + esc(p.paper_id) + '">' + (p.my_submitted_at ? "再做一次" : "开始做题") + "</button>" +
          "</div></div>").join("")
      : '<div class="wl-cr-empty">老师还没有在这个班级发布试卷。</div>';
    detail =
      '<section class="wl-cr-card"><div class="wl-cr-head"><div><h2>' + esc(current.classroom_name) + " · 试卷</h2><p class=\"wl-cr-sub\">点「开始做题」在线作答，交卷自动判分，成绩会让老师看到。</p></div>" +
      '<div class="wl-cr-actions"><button class="wl-cr-ghost" type="button" data-cp-refresh>刷新</button></div></div>' +
      '<div class="wl-cr-list">' + list + "</div></section>";
  }

  shell(
    '<section class="wl-cr-card"><h2>我的班级</h2><div class="wl-cr-list">' + classList + "</div></section>" +
    detail
  );
}

async function loadStudent() {
  const data = rows(await rpc("list_my_classrooms"));
  state.myClasses = data;
  if (!data.some(c => c.classroom_id === state.selectedStudentClass)) {
    state.selectedStudentClass = data.length ? data[0].classroom_id : null;
  }
  state.papers = state.selectedStudentClass
    ? rows(await rpc("list_class_papers", { p_classroom_id: state.selectedStudentClass }))
    : [];
  state.submissions = null;
}

/* ---------------- 老师 ---------------- */

function renderTeacherRegister() {
  shell(
    '<section class="wl-cr-card"><h2>需要老师身份</h2><p>发试卷需要先在「班级作业」页开通老师身份并创建班级。开通后回到这里就能给班级统一发卷。</p>' +
    '<div class="wl-cr-actions" style="margin-top:12px"><a class="wl-cr-primary" href="#/classroom" style="text-decoration:none;display:inline-flex;align-items:center">去开通老师身份 →</a></div></section>'
  );
}

function currentTeacherClass() {
  return state.teacherClasses.find(c => c.classroom_id === state.selectedTeacherClass) || null;
}

// 教材/知识点下拉的联动：换教材后重建单元、知识点选项
function syncTeacherOptions() {
  const b = bridge();
  const cls = currentTeacherClass();
  if (!b || !cls) return;
  const grade = cls.grade;

  const enSelect = $("#cpEnBook", root());
  if (enSelect) {
    const all = b.enBookList ? b.enBookList() : [];
    const forGrade = all.filter(book => (book.editions || []).includes(grade));
    // 优先给这个年级确实有单元内容的教材，避免选了个空教材出不了题
    const withUnits = forGrade.filter(book => (b.listUnits(grade, book.id) || []).length > 0);
    const usable = withUnits.length ? withUnits : (forGrade.length ? forGrade : all);
    const keep = enSelect.value;
    enSelect.innerHTML = usable.map(book =>
      '<option value="' + esc(book.id) + '"' + (book.id === keep ? " selected" : "") + ">" + esc(book.short || book.name) + "</option>").join("");
    if (!usable.some(book => book.id === enSelect.value)) enSelect.value = usable.length ? usable[0].id : "";

    const unitSelect = $("#cpEnUnit", root());
    if (unitSelect) {
      const units = b.listUnits ? (b.listUnits(grade, enSelect.value) || []) : [];
      const unitKeep = unitSelect.dataset.keep || "";
      unitSelect.innerHTML = '<option value="">全部单元</option>' + units.map(u =>
        '<option value="' + esc(u.id) + '"' + (u.id === unitKeep ? " selected" : "") + ">" + esc(u.name) + "</option>").join("");
      if (units.length && !units.some(u => u.id === unitSelect.value)) unitSelect.value = "";
    }
  }

  const mathSelect = $("#cpMathBook", root());
  if (mathSelect) {
    const books = b.mathBookList ? b.mathBookList() : [];
    const keep = mathSelect.value;
    mathSelect.innerHTML = books.map(book =>
      '<option value="' + esc(book.id) + '"' + (book.id === keep ? " selected" : "") + ">" + esc(book.short || book.name) + "</option>").join("");
    if (!books.some(book => book.id === mathSelect.value)) mathSelect.value = books.length ? books[0].id : "";

    const kpSelect = $("#cpMathKp", root());
    if (kpSelect && b.mathKps) {
      const kps = b.mathKps(mathSelect.value, grade) || [];
      const kpKeep = kpSelect.dataset.keep || "";
      kpSelect.innerHTML = '<option value="">全部知识点</option>' + kps.map(kp =>
        '<option value="' + esc(kp) + '"' + (kp === kpKeep ? " selected" : "") + ">" + esc(kp) + "</option>").join("");
      if (kps.length && !kps.includes(kpSelect.value)) kpSelect.value = "";
    }
  }
}

function countOptionsHtml() {
  return COUNT_OPTIONS.map(c => '<option value="' + c[0] + '">' + c[1] + "</option>").join("");
}
function modeOptionsHtml() {
  return MODE_OPTIONS.map(m => '<option value="' + m[0] + '">' + m[1] + "</option>").join("");
}

function renderTeacher() {
  const t = state.teacher;
  const classes = state.teacherClasses;
  const current = currentTeacherClass();
  const classList = classes.length
    ? classes.map(c =>
        '<div class="wl-cr-item selectable' + (current && current.classroom_id === c.classroom_id ? " active" : "") +
        '" role="button" tabindex="0" data-cp-pick-teacher="' + esc(c.classroom_id) + '"><div class="wl-cr-body"><strong>' + esc(c.classroom_name) +
        "</strong><small>" + esc(gradeLabel(c.grade)) + " · " + esc(c.student_count) + " 名学生 · " + esc(c.homework_count) + " 份作业</small></div>" +
        (c.invite_code ? '<span class="wl-cr-code">' + esc(c.invite_code) + "</span>" : "") + "</div>").join("")
    : '<div class="wl-cr-empty">还没有班级。先到「班级作业」页创建班级并把班级码发给学生。</div>';

  let detail = "";
  if (current) {
    const subs = state.submissions;
    const paperList = state.papers.length
      ? state.papers.map(p => {
          const open = subs && subs.paperId === p.paper_id;
          return '<div class="wl-cr-item"><div class="wl-cr-body"><strong>' + esc(p.title) + "</strong>" +
            '<small>共 ' + esc(p.total) + " 题 · " + (p.due_on ? "截止 " + esc(fmtDate(p.due_on)) : "不限截止") +
            " · 发布于 " + esc(fmtDate(p.created_at)) + "</small>" +
            '<small>交卷 ' + esc(p.submitted_count || 0) + " / " + esc(p.student_count || 0) + " 人</small>" + subsHtmlFor(p, open) +
            '</div><div class="wl-cr-actions">' +
            '<button class="wl-cr-ghost" type="button" data-cp-progress="' + esc(p.paper_id) + '" aria-expanded="' + open + '">' + (open ? "收起成绩" : "查看成绩") + "</button>" +
            '<button class="wl-cr-ghost danger" type="button" data-cp-del-paper="' + esc(p.paper_id) + '">删除</button></div></div>';
        }).join("")
      : '<div class="wl-cr-empty">这个班级还没有试卷，先在下面组一份发下去。</div>';

    detail =
      '<section class="wl-cr-card"><div class="wl-cr-head"><div><h2>' + esc(current.classroom_name) + '</h2><p class="wl-cr-sub">' + esc(gradeLabel(current.grade)) + " · 试卷由你从题库组好，发布后全班统一作答</p></div>" +
      '<div class="wl-cr-actions"><button class="wl-cr-ghost" type="button" data-cp-refresh>刷新</button></div></div>' +
      '<h2 style="margin-top:14px;font-size:14px">已发布的试卷</h2><div class="wl-cr-list">' + paperList + "</div></section>" +
      '<section class="wl-cr-card"><h2>组卷并发布</h2><p>英语从词库按单元抽词，数学从题库按知识点现场出题，发卷时题目会固定下来，所有学生做同一份。</p>' +
      '<form class="wl-cr-form" data-cp-publish>' +
      '<div class="wl-cr-row"><div><label for="cpPaperTitle">试卷名称</label><input id="cpPaperTitle" name="title" minlength="2" maxlength="40" placeholder="例如 Unit 3 单词过关卷" required></div>' +
      '<div><label for="cpPaperDue">截止日期（选填）</label><input id="cpPaperDue" name="due" type="date" min="' + todayIso() + '"></div></div>' +
      '<div class="wl-cp-block" id="cpMathBlock"><label class="paper-switch" for="cpUseMath" style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" id="cpUseMath" checked> ➗ 数学练习</label>' +
      '<div class="wl-cp-row" style="margin-top:8px"><div><label for="cpMathBook">数学教材</label><select id="cpMathBook"></select></div>' +
      '<div><label for="cpMathKp">知识点</label><select id="cpMathKp"></select></div>' +
      '<div><label for="cpMathCount">题量</label><select id="cpMathCount">' + countOptionsHtml() + '</select></div></div></div>' +
      '<div class="wl-cp-block" id="cpEnBlock"><label class="paper-switch" for="cpUseEn" style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" id="cpUseEn" checked> 🔤 英语单词</label>' +
      '<div class="wl-cp-row" style="margin-top:8px"><div><label for="cpEnBook">英语教材</label><select id="cpEnBook"></select></div>' +
      '<div><label for="cpEnUnit">单元</label><select id="cpEnUnit"></select></div>' +
      '<div><label for="cpEnMode">题型</label><select id="cpEnMode">' + modeOptionsHtml() + '</select></div>' +
      '<div><label for="cpEnCount">题量</label><select id="cpEnCount">' + countOptionsHtml() + "</select></div></div></div>" +
      '<div class="wl-cr-actions" style="margin-top:10px"><button class="wl-cr-ghost" type="button" data-cp-preview>👁 生成预览</button>' +
      '<button class="wl-cr-primary" type="submit">📨 发布试卷</button></div>' +
      '<div data-cp-preview-box></div>' +
      "</form></section>";
  }

  shell(
    '<section class="wl-cr-card"><div class="wl-cr-head"><div><h2>' + esc(t.display_name) + ' 老师</h2><p class="wl-cr-sub">可以创建最多 10 个班级</p></div></div>' +
    '<form class="wl-cr-form" data-cp-refresh-classes><div class="wl-cr-row">' +
    '<div><label for="cpClassJump">选择要发卷的班级</label><select id="cpClassJump">' +
    classes.map(c => '<option value="' + esc(c.classroom_id) + '"' + (current && c.classroom_id === current.classroom_id ? " selected" : "") + ">" + esc(c.classroom_name) + "（" + esc(gradeLabel(c.grade)) + "）</option>").join("") +
    "</select></div></div></form></section>" +
    '<section class="wl-cr-card"><h2>我的班级</h2><div class="wl-cr-list">' + classList + "</div></section>" +
    detail
  );

  // 联动下拉需要等 DOM 挂上再填
  setTimeout(syncTeacherOptions, 0);
}

// 成绩名单里嵌在试卷卡片里（open 时才有内容）
function subsHtmlFor(p, open) {
  return open ? '<div data-cp-subs="' + esc(p.paper_id) + '">' + renderSubmissions(state.submissions) + "</div>" : "";
}

function marksHtml(detail, total) {
  const list = Array.isArray(detail) ? detail : [];
  const cells = [];
  for (let i = 0; i < total; i += 1) {
    const v = list[i];
    cells.push('<i class="' + (v === true ? "ok" : v === false ? "no" : "none") + '" title="第 ' + (i + 1) + ' 题">' + (i + 1) + "</i>");
  }
  return '<span class="wl-cp-marks">' + cells.join("") + "</span>";
}

function renderSubmissions(subs) {
  if (!subs) return "";
  const payloadItems = subs.payloadItems || 0;
  const rowsHtml = subs.rows.length
    ? subs.rows.map(r => {
        if (!r.submitted_at) {
          return '<div class="wl-cr-roster"><span>' + esc(r.nickname) + " · 未交卷</span></div>";
        }
        const rate = r.judged ? Math.round((r.right / r.judged) * 100) : 0;
        return '<div class="wl-cr-item" style="cursor:default"><div class="wl-cr-body"><strong>' + esc(r.nickname) +
          "</strong><small>答对 " + esc(r.right) + " / " + esc(r.judged) + " · 正确率 " + rate + "% · " + esc(fmtDate(r.submitted_at)) + "</small>" +
          marksHtml(r.detail, payloadItems) +
          "</div></div>";
      }).join("")
    : '<div class="wl-cr-empty">班级里还没有学生。</div>';
  return '<div class="wl-cr-list" style="margin-top:10px">' + rowsHtml + "</div>";
}

async function loadTeacher() {
  const profile = rows(await rpc("get_my_teacher_profile"))[0] || null;
  state.teacher = profile;
  if (!profile) return;
  const classes = rows(await rpc("list_teacher_classrooms"));
  state.teacherClasses = classes;
  if (!classes.some(c => c.classroom_id === state.selectedTeacherClass)) {
    state.selectedTeacherClass = classes.length ? classes[0].classroom_id : null;
    state.submissions = null;
  }
  if (state.selectedTeacherClass) {
    state.papers = rows(await rpc("list_class_papers", { p_classroom_id: state.selectedTeacherClass }));
    const open = state.submissions && state.submissions.paperId;
    if (open && state.papers.some(p => p.paper_id === open)) {
      await loadSubmissions(open);
    } else {
      state.submissions = null;
    }
  } else {
    state.papers = [];
    state.submissions = null;
  }
}

async function loadSubmissions(paperId) {
  const [subs, paper] = await Promise.all([
    rpc("list_paper_submissions", { p_paper_id: paperId }),
    rpc("get_class_paper", { p_paper_id: paperId })
  ]);
  const paperRow = rows(paper)[0] || {};
  const payload = paperRow.payload || {};
  const sections = Array.isArray(payload.sections) ? payload.sections : [];
  const payloadItems = sections.reduce((sum, sec) => sum + ((sec.items || []).length), 0);
  state.submissions = {
    paperId: paperId,
    rows: rows(subs),
    payloadItems: payloadItems
  };
}

/* ---------------- 渲染调度 ---------------- */

function paint() {
  if (!signedIn()) return renderSignedOut();
  if (state.role === "teacher") {
    if (state.teacher === undefined) return renderLoading("正在读取老师信息…");
    return state.teacher ? renderTeacher() : renderTeacherRegister();
  }
  return renderStudent();
}

let loadToken = 0;
async function refresh() {
  if (!root()) return;
  if (!signedIn()) return paint();
  const token = ++loadToken;
  if (state.role === "teacher" && state.teacher === undefined) renderLoading("正在读取老师信息…");
  try {
    if (state.role === "teacher") await loadTeacher();
    else await loadStudent();
  } catch (error) {
    if (token !== loadToken) return;
    if (state.role === "teacher" && state.teacher === undefined) state.teacher = null;
    state.message = { text: errorText(error), error: true };
  }
  if (token === loadToken) paint();
}

async function act(button, task, okText) {
  if (button) button.disabled = true;
  try {
    await task();
    state.message = okText ? { text: okText, error: false } : null;
    await refresh();
  } catch (error) {
    setMessage(errorText(error), true);
    if (button) button.disabled = false;
  }
}

function bind() {
  const node = root();
  if (!node || node.dataset.cpBound) return;
  node.dataset.cpBound = "1";

  node.addEventListener("click", event => {
    const t = event.target;
    const roleBtn = t.closest("[data-cp-role]");
    if (roleBtn) {
      if (state.role === roleBtn.dataset.cpRole) return;
      state.role = roleBtn.dataset.cpRole;
      state.message = null;
      state.papers = [];
      state.submissions = null;
      state.preview = null;
      paint();
      refresh();
      return;
    }
    if (t.closest("[data-cp-login]")) {
      const b = bridge();
      if (b && b.openLogin) b.openLogin();
      return;
    }
    if (t.closest("[data-cp-refresh]")) { state.message = null; refresh(); return; }

    const pickT = t.closest("[data-cp-pick-teacher]");
    if (pickT) { state.selectedTeacherClass = pickT.dataset.cpPickTeacher; state.submissions = null; state.preview = null; state.message = null; refresh(); return; }
    const pickS = t.closest("[data-cp-pick-student]");
    if (pickS) { state.selectedStudentClass = pickS.dataset.cpPickStudent; state.message = null; refresh(); return; }

    const take = t.closest("[data-cp-take]");
    if (take) { startPaper(take.dataset.cpTake); return; }
    const withdraw = t.closest("[data-cp-withdraw]");
    if (withdraw) {
      if (!confirm("确定撤回这次交卷吗？老师那边会看到你还没交。")) return;
      act(withdraw, async () => {
        await rpc("withdraw_class_paper", { p_paper_id: withdraw.dataset.cpWithdraw });
        toast("已撤回交卷");
      });
      return;
    }
    const prog = t.closest("[data-cp-progress]");
    if (prog) {
      const id = prog.dataset.cpProgress;
      if (state.submissions && state.submissions.paperId === id) {
        state.submissions = null;
        paint();
        return;
      }
      act(prog, () => loadSubmissions(id));
      return;
    }
    const delPaper = t.closest("[data-cp-del-paper]");
    if (delPaper) {
      if (!confirm("确定删除这份试卷吗？学生的交卷记录也会一起删除。")) return;
      act(delPaper, () => rpc("delete_class_paper", { p_paper_id: delPaper.dataset.cpDelPaper }), "试卷已删除");
      return;
    }
    const previewBtn = t.closest("[data-cp-preview]");
    if (previewBtn) {
      const spec = buildSpec();
      state.preview = spec;
      const box = $("[data-cp-preview-box]", node);
      if (box) box.innerHTML = previewHtml(spec);
      if (!spec) setMessage("没有可出的题：检查一下勾选的板块和题量", true);
      else setMessage(null);
      return;
    }
  });

  node.addEventListener("change", event => {
    const t = event.target;
    if (t.id === "cpEnBook") {
      const unit = $("#cpEnUnit", node);
      if (unit) unit.dataset.keep = "";
      syncTeacherOptions();
    } else if (t.id === "cpMathBook") {
      const kp = $("#cpMathKp", node);
      if (kp) kp.dataset.keep = "";
      syncTeacherOptions();
    } else if (t.id === "cpUseMath" || t.id === "cpUseEn") {
      const mathBlock = $("#cpMathBlock", node);
      const enBlock = $("#cpEnBlock", node);
      if (mathBlock) mathBlock.classList.toggle("is-off", !$("#cpUseMath", node).checked);
      if (enBlock) enBlock.classList.toggle("is-off", !$("#cpUseEn", node).checked);
    } else if (t.id === "cpClassJump") {
      state.selectedTeacherClass = t.value;
      state.submissions = null;
      state.preview = null;
      refresh();
    }
  });

  node.addEventListener("submit", event => {
    const form = event.target;
    event.preventDefault();
    const data = new FormData(form);
    if (form.matches("[data-cp-publish]")) {
      const spec = buildSpec();
      if (!spec) { setMessage("没有可出的题：至少勾选一个板块，且题库里要有对应内容", true); return; }
      const title = String(data.get("title") || "").trim();
      const due = data.get("due") || null;
      act($("button[type=submit]", form), async () => {
        await rpc("create_class_paper", {
          p_classroom_id: state.selectedTeacherClass,
          p_title: title,
          p_payload: spec,
          p_due_on: due
        });
        state.preview = null;
      }, "试卷已发布，全班学生现在就能看到");
    }
  });

  node.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const item = event.target.closest("[data-cp-pick-teacher],[data-cp-pick-student]");
    if (!item || item !== event.target) return;
    event.preventDefault();
    item.click();
  });
}

/* ---------------- 学生：领卷做题 ---------------- */

async function startPaper(paperId) {
  try {
    const row = rows(await rpc("get_class_paper", { p_paper_id: paperId }))[0];
    if (!row) throw new Error("试卷不存在");
    const payload = row.payload || {};
    const sections = (Array.isArray(payload.sections) ? payload.sections : []).map((sec, index) => ({
      title: sec.title || ((CN_NUM[index] || (index + 1)) + "、练习"),
      note: sec.note || "",
      items: (sec.items || []).map(item => ({
        kind: item.kind === "math" ? "math" : "en",
        mode: item.mode || "",
        refId: item.refId || "",
        stem: item.stem || "",
        tag: item.tag || "",
        tip: item.tip || "",
        images: Array.isArray(item.images) ? item.images.slice(0, 3) : [],
        answer: item.answer || "",
        accept: Array.isArray(item.accept) ? item.accept : undefined,
        gradable: item.gradable !== false,
        userAnswer: "",
        ok: null
      }))
    }));
    const total = sections.reduce((sum, sec) => sum + sec.items.length, 0);
    if (!total) { toast("这份试卷是空的，联系老师看看吧"); return; }
    const b = bridge();
    if (!b || !b.startAssignedPaper) { toast("页面版本过旧，请刷新后重试"); return; }
    b.startAssignedPaper({
      paperId: row.paper_id,
      classroomId: row.classroom_id,
      classroomName: row.classroom_name,
      title: row.title,
      dueOn: row.due_on,
      sections: sections,
      total: total
    });
  } catch (error) {
    toast(errorText(error));
  }
}

/* 交卷后由错题试卷页回调：把成绩 + 每题对错上传给老师 */
async function submitResult(assignment, items) {
  const flat = Array.isArray(items) ? items : [];
  const judged = flat.filter(item => item.ok !== null && item.ok !== undefined).length;
  const right = flat.filter(item => item.ok === true).length;
  const detail = flat.map(item => (item.ok === true ? true : item.ok === false ? false : null));
  await rpc("submit_class_paper", {
    p_paper_id: assignment.paperId,
    p_judged: judged,
    p_right: right,
    p_wrong: Math.max(0, judged - right),
    p_detail: detail
  });
}

function mount() {
  if (!root()) return;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  bind();
  window.addEventListener("wordlearn:auth-change", () => {
    state.teacher = undefined;
    state.teacherClasses = [];
    state.myClasses = [];
    state.papers = [];
    state.submissions = null;
    state.preview = null;
    state.message = null;
    if (location.hash.startsWith("#/classpapers")) refresh();
  });
}

window.WordlearnClassPapers = {
  render() {
    bind();
    paint();
    refresh();
  },
  submitResult: (assignment, items) => submitResult(assignment, items).then(
    () => toast("成绩已交给老师"),
    error => toast("成绩上传失败：" + errorText(error))
  )
};

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
else mount();
})();
