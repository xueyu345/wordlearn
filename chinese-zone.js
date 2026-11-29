/* 知小兜 · 语文专区（Chinese learning zone）
 * Initial grade-level practice samples; not a complete official textbook transcription.
 */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const gradeData = {
    1: [
      ["天","tiān","大","天空","蓝蓝的天空飘着白云。"],["地","dì","土","土地","小树在土地里慢慢长大。"],["人","rén","人","大人","我们要做诚实的人。"],["口","kǒu","口","门口","门口有一棵高高的树。"],["日","rì","日","日子","今天是快乐的日子。"],["月","yuè","月","月亮","弯弯的月亮挂在夜空。"],["山","shān","山","高山","远处有一座绿色的高山。"],["水","shuǐ","水","河水","清清的河水向前流。"],["火","huǒ","火","火苗","节日的灯光像小小的火苗。"],["木","mù","木","木头","木头可以做成小凳子。"],["禾","hé","禾","禾苗","田里的禾苗喝饱了水。"],["云","yún","二","白云","白云像棉花一样柔软。"],["雨","yǔ","雨","下雨","下雨了，我们撑起小雨伞。"],["风","fēng","风","微风","微风轻轻吹过树梢。"],["花","huā","艹","花朵","花园里的花朵开了。"],["鸟","niǎo","鸟","小鸟","小鸟站在枝头唱歌。"]],
    2: [
      ["春","chūn","日","春天","春天来了，小草探出了头。"],["冬","dōng","夂","冬天","冬天的早晨有些寒冷。"],["雪","xuě","雨","雪花","雪花落在屋顶上。"],["柳","liǔ","木","柳树","河边的柳树长出了新芽。"],["桃","táo","木","桃花","粉红的桃花开满枝头。"],["杏","xìng","木","杏树","院子里的杏树结了果子。"],["园","yuán","囗","花园","我们在花园里观察昆虫。"],["孔","kǒng","子","孔雀","孔雀展开了美丽的羽毛。"],["桥","qiáo","木","石桥","小河上有一座石桥。"],["群","qún","羊","一群","一群小鱼在水里游来游去。"],["队","duì","阝","队伍","同学们排着整齐的队伍。"],["旗","qí","方","红旗","操场上的红旗迎风飘扬。"],["铜","tóng","钅","铜号","小朋友吹响了铜号。"],["杨","yáng","木","杨树","高大的杨树为我们遮阳。"],["壮","zhuàng","士","强壮","每天运动让身体更强壮。"],["桐","tóng","木","梧桐","梧桐叶在秋风中摇动。"]],
    3: [
      ["晨","chén","日","早晨","早晨的校园充满了读书声。"],["绒","róng","纟","绒毛","小猫身上的绒毛十分柔软。"],["球","qiú","王","足球","放学后我们去操场踢足球。"],["汉","hàn","氵","汉字","汉字有着悠久的历史。"],["艳","yàn","色","鲜艳","鲜艳的花朵吸引了蝴蝶。"],["服","fú","月","衣服","妈妈把干净的衣服收好。"],["静","jìng","青","安静","图书馆里需要保持安静。"],["停","tíng","亻","停止","雨停了，天空出现彩虹。"],["粗","cū","米","粗心","做完题要检查，不能粗心。"],["影","yǐng","彡","影子","太阳下我们的影子变长了。"],["落","luò","艹","落叶","秋天的落叶铺满小路。"],["荒","huāng","艹","荒野","探险队走过安静的荒野。"],["笛","dí","竹","笛子","清脆的笛声从窗外传来。"],["舞","wǔ","夕","跳舞","大家围成圆圈快乐地跳舞。"],["猜","cāi","犭","猜想","我猜明天会是晴天。"],["扬","yáng","扌","表扬","老师表扬了认真读书的同学。"]],
    4: [
      ["潮","cháo","氵","潮水","潮水轻轻拍打着岸边。"],["据","jù","扌","根据","我们要根据事实表达想法。"],["堤","dī","土","堤岸","人们沿着堤岸散步。"],["阔","kuò","门","宽阔","宽阔的田野一眼望不到边。"],["盼","pàn","目","盼望","我盼望着周末去看望奶奶。"],["滚","gǔn","氵","滚动","圆球沿着斜坡滚动起来。"],["顿","dùn","页","顿时","听到好消息，大家顿时笑了。"],["逐","zhú","辶","逐渐","天气逐渐变得暖和。"],["犹","yóu","犭","犹如","湖面犹如一面明亮的镜子。"],["崩","bēng","山","崩塌","雨水冲刷后，山坡出现了崩塌。"],["震","zhèn","雨","地震","地震演练时要听从老师指挥。"],["余","yú","人","剩余","我们把剩余的纸张整理好。"],["淘","táo","氵","淘气","淘气的小狗追着皮球跑。"],["鹅","é","鸟","白鹅","白鹅在池塘边慢慢游水。"],["卵","luǎn","卩","鸟卵","鸟妈妈小心地守护鸟卵。"],["坑","kēng","土","土坑","小朋友在沙地里挖了一个土坑。"]],
    5: [
      ["毯","tǎn","毛","地毯","柔软的地毯让房间更温暖。"],["陈","chén","阝","陈列","博物馆里陈列着古老的器物。"],["裳","shang","衣","衣裳","舞台上的衣裳色彩鲜艳。"],["虹","hóng","虫","彩虹","雨后天空出现了一道彩虹。"],["蹄","tí","足","马蹄","马蹄声从远处传来。"],["腐","fǔ","肉","豆腐","奶奶做的豆腐鲜嫩可口。"],["稍","shāo","禾","稍微","请把声音稍微调小一点。"],["微","wēi","彳","微笑","她微笑着向大家问好。"],["幽","yōu","幺","幽静","山谷里有一条幽静的小路。"],["雅","yǎ","隹","优雅","白天鹅优雅地游过湖面。"],["案","àn","木","答案","请把答案写在横线上。"],["拙","zhuō","扌","笨拙","小企鹅走起路来有些笨拙。"],["薄","báo","艹","薄纸","这张薄纸可以折成小船。"],["糊","hú","米","模糊","玻璃上的水汽让景色变得模糊。"],["恍","huǎng","忄","恍惚","他听得入神，恍若置身故事中。"],["德","dé","彳","品德","诚实守信是一种可贵的品德。"]],
    6: [
      ["瀑","pù","氵","瀑布","山间的瀑布发出清亮的声音。"],["津","jīn","氵","津津有味","妹妹津津有味地读着故事。"],["俏","qiào","亻","俏丽","春天的花朵显得格外俏丽。"],["桨","jiǎng","木","船桨","爷爷用船桨慢慢划船。"],["暇","xiá","日","闲暇","闲暇时我喜欢读书和画画。"],["峭","qiào","山","陡峭","山路旁有陡峭的岩壁。"],["躯","qū","身","身躯","小树挺直身躯迎接阳光。"],["魁","kuí","鬼","魁梧","那位叔叔身材魁梧。"],["婉","wǎn","女","婉转","鸟儿婉转的歌声十分动听。"],["挠","náo","扌","阻挠","遇到困难也不要轻易放弃。"],["庸","yōng","广","平庸","坚持学习能让每一天更充实。"],["劈","pī","刀","劈开","木匠小心地劈开木板。"],["寝","qǐn","宀","寝室","大家把寝室整理得整整齐齐。"],["频","pín","页","频繁","频繁使用电子产品要注意休息。"],["朦","méng","月","朦胧","清晨的远山笼罩在朦胧雾气中。"],["胧","lóng","月","朦胧","月光下的树影有些朦胧。"]]
  };
  const sentenceData = {
    1: [["观察句","太阳出来了，小鸟在树枝上唱歌。","读一读，找出句子里写到的事物。"],["想象句","弯弯的月亮像一只小船。","说一说，月亮还像什么？"],["表达句","我和小伙伴一起整理书包。","试着说说你每天会做的一件事。"]],
    2: [["描写句","春风轻轻吹过，柳枝在河边跳舞。","找出描写动作的词语。"],["比喻句","雪花像一片片白色的羽毛落下来。","想一想，还能用什么比喻雪花？"],["连贯句","放学后，我先洗手，再认真完成作业。","用“先……再……”说一句话。"]],
    3: [["观察句","清晨，校园里传来清脆的读书声。","找出句子中的时间和声音。"],["拟人句","秋风唱着歌，把金黄的树叶送到地面。","说说句子把秋风当成了什么。"],["感受句","看到大家互相帮助，我的心里暖暖的。","说说你什么时候有过这样的感受。"]],
    4: [["描写句","雨后的山林空气清新，树叶上闪着晶莹的水珠。","找出描写景物的词语。"],["顺序句","清晨我们出发，中午到达山脚，傍晚返回家中。","说说句子按照什么顺序写。"],["想象句","夜空中的星星眨着眼睛，仿佛在和我们打招呼。","找一找句子中的想象。"]],
    5: [["细节句","她轻轻推开窗户，微风便带着花香跑进屋里。","圈出表现动作轻柔的词语。"],["抒情句","每当想起那次帮助，我心里总会涌起一阵感动。","说说句子表达了怎样的心情。"],["写景句","远处的山峰披着薄雾，近处的小溪映着阳光。","句子从哪两个角度描写景物？"]],
    6: [["排比句","操场上有奔跑的身影，有响亮的口号，也有灿烂的笑脸。","体会排比句带来的表达效果。"],["转折句","虽然路程很远，但是我们依然准时到达。","找出表示转折关系的关联词。"],["感悟句","真正的成长，不只是学会知识，更是懂得担当与分享。","说说你对这句话的理解。"]]
  };
  const prompts = ["认真","发现","勇敢","整齐","突然","因为……所以……","虽然……但是……","一边……一边……","不仅……还……"];
  const keyFor = (grade) => "wordlearn.chinese.v1.g" + grade;
  // 生字单元：每 8 个字算一单元，供「单元选择」切换
  const UNIT_SIZE = 8;
  const QUIZ_LENGTH = 10;
  const STROKE_CDN = "https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/";
  const strokeFailed = new Set();
  const unitChunkCache = {};
  let activeTab = "characters";
  let currentPrompt = 0;
  let currentGrade = 1;
  let unitIndex = -1; // -1 = 全部生字
  let practiceMode = "write"; // write | quiz
  let quiz = null;
  let saved = { mastered: [], sentences: [], vocab: [], quiz: {} };
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const gradeName = (n) => ["","一年级","二年级","三年级","四年级","五年级","六年级"][n] || "一年级";
  const todayText = () => new Date().toLocaleDateString("zh-CN");
  function loadState() {
    try { saved = JSON.parse(localStorage.getItem(keyFor(currentGrade)) || '{"mastered":[],"sentences":[],"vocab":[],"quiz":{}}'); }
    catch (_) { saved = { mastered: [], sentences: [], vocab: [], quiz: {} }; }
    if (!saved || typeof saved !== "object") saved = { mastered: [], sentences: [], vocab: [], quiz: {} };
    if (!Array.isArray(saved.mastered)) saved.mastered = [];
    if (!Array.isArray(saved.sentences)) saved.sentences = [];
    if (!Array.isArray(saved.vocab)) saved.vocab = [];
    saved.mastered = [...new Set(saved.mastered.filter((x) => typeof x === "string" && x))];
    saved.sentences = saved.sentences
      .filter((x) => x && typeof x.text === "string" && x.text)
      .map((x) => ({
        text: x.text,
        word: typeof x.word === "string" ? x.word : "",
        date: typeof x.date === "string" ? x.date : ""
      }))
      .slice(-30);
    saved.vocab = saved.vocab
      .filter((v) => v && typeof v === "object" && typeof v.w === "string" && v.w)
      .filter((v, i, arr) => arr.findIndex((x) => x.w === v.w) === i);
    if (!saved.quiz || typeof saved.quiz !== "object") saved.quiz = {};
    ["plays", "best", "correct", "total"].forEach((key) => {
      if (!Number.isFinite(saved.quiz[key])) saved.quiz[key] = 0;
    });
  }
  function saveState() {
    try { localStorage.setItem(keyFor(currentGrade), JSON.stringify(saved)); }
    catch (_) { /* private browsing storage may be unavailable */ }
  }
  function currentWords() { return gradeData[currentGrade] || gradeData[1]; }
  function unitChunks() {
    if (!unitChunkCache[currentGrade]) {
      const words = currentWords();
      const chunks = [];
      for (let i = 0; i < words.length; i += UNIT_SIZE) chunks.push(words.slice(i, i + UNIT_SIZE));
      unitChunkCache[currentGrade] = chunks;
    }
    return unitChunkCache[currentGrade];
  }
  function visibleWords() {
    const chunks = unitChunks();
    if (unitIndex >= 0 && chunks[unitIndex]) return chunks[unitIndex];
    return currentWords();
  }
  function unitName(i) { return "第" + ["一","二","三","四","五","六"][i] + "单元"; }
  function searchQuery() { return ($("#cnSearch")?.value || "").trim().toLowerCase(); }
  function renderUnitBar() {
    const bar = $("#cnUnitBar");
    if (!bar) return;
    const chunks = unitChunks();
    const chips = ['<button class="cn-unit-chip' + (unitIndex === -1 ? ' on' : '') + '" type="button" data-cn-unit="-1">全部生字 · ' + currentWords().length + '</button>'];
    chunks.forEach((chunk, i) => {
      chips.push('<button class="cn-unit-chip' + (unitIndex === i ? ' on' : '') + '" type="button" data-cn-unit="' + i + '">' + esc(unitName(i)) + ' · ' + chunk.length + ' 字</button>');
    });
    bar.innerHTML = chips.join("");
  }
  function renderCharacters(refreshUnitBar) {
    const grid = $("#cnCharacterGrid");
    if (!grid) return;
    if (refreshUnitBar !== false) renderUnitBar();
    const query = searchQuery();
    const masteredSet = new Set(saved.mastered);
    const vocabSet = new Set(saved.vocab.map((v) => v.w));
    const rows = visibleWords().filter((w) => w.join(" ").toLowerCase().includes(query));
    grid.innerHTML = rows.map((w) => {
      const done = masteredSet.has(w[0]);
      const inVocab = vocabSet.has(w[3]);
      return '<article class="cn-char-card' + (done ? ' mastered' : '') + '" data-cn-char="' + esc(w[0]) + '">' +
        '<div class="cn-char-main">' + esc(w[0]) + '</div><div class="cn-char-pinyin">' + esc(w[1]) + '</div>' +
        '<div class="cn-char-meta">部首：' + esc(w[2]) + '</div><div class="cn-char-words">组词：' + esc(w[3]) + '</div>' +
        '<div class="cn-char-example">' + esc(w[4]) + '</div><div class="cn-char-actions">' +
        '<button class="cn-mini-btn" type="button" data-cn-speak="' + esc(w[0]) + '">🔊 听读</button>' +
        '<button class="cn-mini-btn ' + (done ? 'done' : '') + '" type="button" data-cn-master="' + esc(w[0]) + '">' + (done ? '✓ 已认识' : '标记认识') + '</button>' +
        '<button class="cn-mini-btn ' + (inVocab ? 'on' : '') + '" type="button" data-cn-vocab="' + esc(w[3]) + '">' + (inVocab ? '✓ 生词本' : '＋ 生词') + '</button></div></article>';
    }).join("") || '<p class="chinese-empty">没有找到匹配的生字，试试其他关键词。</p>';
    const chunks = unitChunks();
    const inUnit = unitIndex >= 0 && chunks[unitIndex];
    const scope = inUnit ? unitName(unitIndex) + " · " : "";
    $("#cnCount").textContent = scope + "显示 " + rows.length + "/" + currentWords().length + " 字 · 已认识 " + saved.mastered.length + " 个 · 生词本 " + saved.vocab.length + " 个";
  }
  function renderSentences() {
    const list = $("#cnSentenceList");
    if (!list) return;
    const query = searchQuery();
    const rows = (sentenceData[currentGrade] || sentenceData[1]).filter((item) =>
      !query || item.join(" ").toLowerCase().includes(query));
    list.innerHTML = rows.map((item) =>
      '<article class="cn-sentence-card"><p>' + esc(item[1]) + '</p><small>' + esc(item[0]) + ' · ' + esc(item[2]) + '</small>' +
      '<button type="button" data-cn-speak="' + esc(item[1]) + '">🔊 朗读例句</button></article>'
    ).join("") || '<p class="chinese-empty">没有找到匹配的例句，试试其他关键词。</p>';
    $("#cnCount").textContent = "本年级 " + (sentenceData[currentGrade] || []).length + " 组表达示例"
      + (rows.length !== (sentenceData[currentGrade] || []).length ? " · 筛选出 " + rows.length + " 组" : "");
  }
  function renderVocab() {
    const list = $("#cnVocabList");
    if (!list) return;
    const query = searchQuery();
    const rows = saved.vocab.filter((v) =>
      !query || [v.w, v.pinyin, v.char, v.example].join(" ").toLowerCase().includes(query));
    list.innerHTML = rows.length ? rows.map((v) => {
      const done = Boolean(v.done);
      const meta = [v.char ? "字：" + v.char : "", v.pinyin || "", v.date || ""].filter(Boolean).join(" · ");
      return '<article class="cn-vocab-item' + (done ? ' done' : '') + '">' +
        '<div class="cn-vocab-head"><b>' + esc(v.w) + '</b><small>' + esc(meta) + '</small></div>' +
        (v.example ? '<p class="cn-vocab-example">' + esc(v.example) + '</p>' : '') +
        '<div class="cn-vocab-actions">' +
        '<button class="cn-mini-btn" type="button" data-cn-vspeak="' + esc(v.w) + '" data-cn-vex="' + esc(v.example || "") + '">🔊 听读</button>' +
        '<button class="cn-mini-btn ' + (done ? 'done' : '') + '" type="button" data-cn-vdone="' + esc(v.w) + '">' + (done ? '↩️ 再巩固' : '✓ 已会了') + '</button>' +
        '<button class="cn-mini-btn" type="button" data-cn-vdel="' + esc(v.w) + '">🗑 移出</button></div></article>';
    }).join("") : '<p class="chinese-empty">生词本还是空的。点生字卡片上的「＋ 生词」，或在上面手动添加吧。</p>';
    const todo = saved.vocab.filter((v) => !v.done).length;
    $("#cnCount").textContent = "生词本 " + saved.vocab.length + " 个 · 待巩固 " + todo + " 个";
  }
  function renderActive() {
    if (activeTab === "characters") renderCharacters(false);
    else if (activeTab === "sentences") renderSentences();
    else if (activeTab === "vocab") renderVocab();
  }
  function toggleCardVocab(word) {
    const source = currentWords().find((w) => w[3] === word);
    const exists = saved.vocab.find((v) => v.w === word);
    if (exists) {
      saved.vocab = saved.vocab.filter((v) => v.w !== word);
    } else {
      saved.vocab.push({
        w: word,
        char: source ? source[0] : "",
        pinyin: source ? source[1] : "",
        example: source ? source[4] : "",
        date: todayText(),
        done: false
      });
    }
    saveState(); renderActive();
  }
  function addCustomVocab() {
    const word = ($("#cnVocabWord").value || "").trim();
    const note = $("#cnVocabNote");
    if (!/^[一-龥·]{1,12}$/.test(word)) {
      if (note) note.textContent = "请填写 1–12 个汉字组成的词语。";
      return;
    }
    if (saved.vocab.some((v) => v.w === word)) {
      if (note) note.textContent = "「" + word + "」已经在生词本里啦。";
      return;
    }
    saved.vocab.push({
      w: word,
      char: "",
      pinyin: ($("#cnVocabPinyin").value || "").trim(),
      example: ($("#cnVocabExample").value || "").trim(),
      date: todayText(),
      done: false
    });
    saveState();
    $("#cnVocabWord").value = ""; $("#cnVocabPinyin").value = ""; $("#cnVocabExample").value = "";
    if (note) note.textContent = "已收进生词本，记得常回来巩固哦！";
    renderVocab();
  }
  function updateVocab(word, patch) {
    const item = saved.vocab.find((v) => v.w === word);
    if (!item) return;
    Object.assign(item, patch);
    saveState(); renderVocab();
  }

  /* ---------- 生字练习窗：田字格 + 部首 + 分步笔画 ---------- */
  const strokeCache = {};
  let modalEl = null;
  let modalWord = null;   // 当前弹窗展示的生字条目 [字,拼音,部首,组词,例句]
  let strokeData = null;  // { strokes:[path...], medians:[...] }
  let strokeStep = 0;     // 已揭示的笔画数
  let strokePlaying = false;
  let strokeTimer = null;

  function speakCn(text) {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN"; utterance.rate = 0.82;
    window.speechSynthesis.speak(utterance);
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    const mask = document.createElement("div");
    mask.className = "cn-modal-mask";
    mask.id = "cnCharModal";
    mask.hidden = true;
    mask.innerHTML =
      '<div class="cn-modal" role="dialog" aria-modal="true" aria-label="生字练习">' +
        '<div class="cn-modal-head"><div><h3 id="cnmTitle"></h3><small id="cnmSub"></small></div>' +
        '<button class="cn-modal-close" type="button" id="cnmClose" aria-label="关闭">✕</button></div>' +
        '<div class="cn-modal-grid">' +
          '<div class="cn-tianzige"><span class="cn-tz-char" id="cnmChar"></span></div>' +
          '<div class="cn-modal-info">' +
            '<p>拼音：<b id="cnmPinyin"></b></p>' +
            '<p>部首：<b id="cnmRadical"></b>　组词：<b id="cnmWord"></b></p>' +
            '<p>笔画：<b id="cnmStrokeCount">—</b>　笔顺：<b id="cnmStrokeState">加载中…</b></p>' +
            '<p class="cn-modal-example" id="cnmExample"></p>' +
          '</div>' +
        '</div>' +
        '<div class="cn-stroke-box">' +
          '<svg class="cn-stroke-svg" id="cnmSvg" viewBox="0 0 1024 1024" aria-label="笔顺演示"></svg>' +
          '<div class="cn-stroke-side">' +
            '<div class="cn-stroke-count" id="cnmStep">第 0 / 0 笔</div>' +
            '<div class="cn-stroke-hint">点击「下一笔」逐笔显示，也可以自动播放看完整笔顺。</div>' +
            '<div class="cn-stroke-btns">' +
              '<button class="cn-stroke-btn" type="button" id="cnmPrev">‹ 上一笔</button>' +
              '<button class="cn-stroke-btn" type="button" id="cnmNext">下一笔 ›</button>' +
              '<button class="cn-stroke-btn" type="button" id="cnmAuto">▶ 自动播放</button>' +
              '<button class="cn-stroke-btn" type="button" id="cnmReset">↺ 重来</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="cn-modal-fallback" id="cnmFallback" hidden>笔顺数据需要联网加载，田字格和字义不受影响。</p>' +
        '<div class="cn-modal-actions">' +
          '<button class="cn-mini-btn" type="button" id="cnmSpeak">🔊 听读</button>' +
          '<button class="cn-mini-btn" type="button" id="cnmMaster"></button>' +
          '<button class="cn-mini-btn" type="button" id="cnmVocab"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(mask);
    mask.addEventListener("click", (e) => { if (e.target === mask) closeCharModal(); });
    $("#cnmClose").addEventListener("click", closeCharModal);
    $("#cnmSpeak").addEventListener("click", () => { if (modalWord) speakCn(modalWord[0] + "，" + modalWord[1]); });
    $("#cnmMaster").addEventListener("click", () => {
      if (!modalWord) return;
      const c = modalWord[0];
      saved.mastered = saved.mastered.includes(c) ? saved.mastered.filter((x) => x !== c) : saved.mastered.concat(c);
      saveState(); renderCharacters(false); syncModalActions();
    });
    $("#cnmVocab").addEventListener("click", () => {
      if (!modalWord) return;
      toggleCardVocab(modalWord[3]);
      syncModalActions();
    });
    $("#cnmPrev").addEventListener("click", () => stepStroke(-1));
    $("#cnmNext").addEventListener("click", () => stepStroke(1));
    $("#cnmReset").addEventListener("click", () => { stopStrokePlay(); strokeStep = 0; renderStrokes(); });
    $("#cnmAuto").addEventListener("click", () => {
      if (strokePlaying) { stopStrokePlay(); return; }
      if (!strokeData || !strokeData.strokes || !strokeData.strokes.length) return;
      if (strokeStep >= strokeData.strokes.length) strokeStep = 0;
      strokePlaying = true;
      $("#cnmAuto").textContent = "⏸ 暂停";
      strokeTimer = setInterval(() => {
        if (strokeStep >= strokeData.strokes.length) { stopStrokePlay(); return; }
        strokeStep += 1; renderStrokes();
      }, 650);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl && !modalEl.hidden) closeCharModal();
    });
    modalEl = mask;
    return mask;
  }

  function syncModalActions() {
    if (!modalWord) return;
    const done = saved.mastered.includes(modalWord[0]);
    $("#cnmMaster").textContent = done ? "✓ 已认识" : "标记认识";
    $("#cnmMaster").classList.toggle("done", done);
    const inVocab = saved.vocab.some((v) => v.w === modalWord[3]);
    $("#cnmVocab").textContent = inVocab ? "✓ 生词本" : "＋ 生词";
    $("#cnmVocab").classList.toggle("on", inVocab);
  }

  function renderStrokes() {
    const svg = $("#cnmSvg");
    if (!svg || !strokeData || !strokeData.strokes) return;
    const total = strokeData.strokes.length;
    svg.innerHTML = strokeData.strokes.map((d, i) => {
      const cls = i < strokeStep ? "cn-stroke-done" : (i === strokeStep ? "cn-stroke-current" : "");
      return '<path class="' + cls + '" d="' + d + '"></path>';
    }).join("");
    $("#cnmStep").textContent = "第 " + Math.min(strokeStep, total) + " / " + total + " 笔";
    $("#cnmPrev").disabled = strokeStep <= 0;
    $("#cnmNext").disabled = strokeStep >= total;
    $("#cnmStrokeState").textContent = strokeStep >= total && total > 0 ? "已完成" : "练习中";
  }

  function stepStroke(delta) {
    if (!strokeData || !strokeData.strokes) return;
    strokeStep = Math.max(0, Math.min(strokeData.strokes.length, strokeStep + delta));
    renderStrokes();
  }

  function stopStrokePlay() {
    strokePlaying = false;
    if (strokeTimer) { clearInterval(strokeTimer); strokeTimer = null; }
    const btn = $("#cnmAuto");
    if (btn) btn.textContent = "▶ 自动播放";
  }

  function loadStrokes(ch) {
    strokeData = null; strokeStep = 0; stopStrokePlay();
    const url = STROKE_CDN + encodeURIComponent(ch) + ".json";
    if (strokeCache[url]) { strokeData = strokeCache[url]; afterStrokeLoad(); return; }
    $("#cnmStrokeCount").textContent = "—";
    $("#cnmStrokeState").textContent = strokeFailed.has(url) ? "不可用" : "加载中…";
    $("#cnmSvg").innerHTML = "";
    $("#cnmFallback").hidden = !strokeFailed.has(url);
    if (strokeFailed.has(url)) return;
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then((data) => {
        strokeCache[url] = data;
        if (modalWord && modalWord[0] === ch) { strokeData = data; afterStrokeLoad(); }
      })
      .catch(() => {
        strokeFailed.add(url);
        if (modalWord && modalWord[0] === ch) {
          $("#cnmStrokeCount").textContent = "—";
          $("#cnmStrokeState").textContent = "不可用";
          $("#cnmFallback").hidden = false;
        }
      });
  }

  function afterStrokeLoad() {
    if (!strokeData) return;
    const total = (strokeData.strokes || []).length;
    $("#cnmStrokeCount").textContent = total + " 画";
    renderStrokes();
  }

  function openCharModal(w) {
    const mask = ensureModal();
    modalWord = w;
    $("#cnmChar").textContent = w[0];
    $("#cnmTitle").textContent = "生字 · " + w[0];
    $("#cnmSub").textContent = gradeName(currentGrade) + (unitIndex >= 0 && unitChunks()[unitIndex] ? " · " + unitName(unitIndex) : "");
    $("#cnmPinyin").textContent = w[1];
    $("#cnmRadical").textContent = w[2];
    $("#cnmWord").textContent = w[3];
    $("#cnmExample").textContent = w[4] ? "例句：" + w[4] : "";
    syncModalActions();
    loadStrokes(w[0]);
    mask.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCharModal() {
    stopStrokePlay();
    if (modalEl) modalEl.hidden = true;
    document.body.style.overflow = "";
    modalWord = null;
  }

  /* ---------- 生字闯关：看拼音/看字/认词语的小测验 ---------- */
  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  function buildOptions(correct, candidates, getText) {
    const seen = new Set([correct]);
    const options = [{ text: correct, correct: true }];
    for (const item of shuffle(candidates)) {
      if (options.length >= 4) break;
      const text = getText(item);
      if (!text || seen.has(text)) continue;
      seen.add(text);
      options.push({ text, correct: false });
    }
    return shuffle(options);
  }
  function quizTypesFor(word) {
    const types = ["pinyin", "sound"];
    if (word[3] && word[3].includes(word[0])) types.push("word");
    return types;
  }
  function makeQuizItem(word, pool) {
    const distractors = pool.filter((w) => w !== word);
    const types = quizTypesFor(word);
    const type = types[Math.floor(Math.random() * types.length)];
    if (type === "word") {
      const wordDistractors = distractors.filter((w) => !(w[3] || "").includes(word[0]));
      return {
        word, type,
        hint: "选出包含这个字的词语",
        question: word[0],
        options: buildOptions(word[3], wordDistractors.length ? wordDistractors : distractors, (w) => w[3])
      };
    }
    if (type === "sound") {
      return {
        word, type,
        hint: "看汉字，选出正确的拼音",
        question: word[0],
        options: buildOptions(word[1], distractors, (w) => w[1])
      };
    }
    const pinyinDistractors = distractors.filter((w) => w[1] !== word[1]);
    return {
      word, type,
      hint: "看拼音，选出正确的汉字",
      question: word[1],
      options: buildOptions(word[0], pinyinDistractors.length ? pinyinDistractors : distractors, (w) => w[0])
    };
  }
  function startQuiz() {
    const pool = shuffle(currentWords());
    quiz = {
      grade: currentGrade,
      items: pool.slice(0, Math.min(QUIZ_LENGTH, pool.length)).map((w) => makeQuizItem(w, pool)),
      index: 0,
      score: 0,
      locked: false,
      selectedIndex: -1,
      feedback: "",
      done: false
    };
  }
  function quizExplanation(item) {
    const w = item.word;
    return "「" + w[0] + "」" + w[1] + " · 组词：" + w[3] + (w[4] ? " · 例句：" + w[4] : "");
  }
  function answerQuiz(optionIndex) {
    if (!quiz || quiz.done) return;
    const item = quiz.items[quiz.index];
    const option = item && item.options[optionIndex];
    if (!option) return;
    if (quiz.locked) {
      if (optionIndex === quiz.selectedIndex) return;
      const previous = item.options[quiz.selectedIndex];
      if (previous && previous.correct) quiz.score -= 1;
      if (option.correct) quiz.score += 1;
      quiz.selectedIndex = optionIndex;
      quiz.feedback = (option.correct ? "回答正确！" : "答错啦，正确答案是「" + item.options.find((o) => o.correct).text + "」。") + quizExplanation(item);
      renderQuiz();
      return;
    }
    quiz.locked = true;
    quiz.selectedIndex = optionIndex;
    if (option.correct) quiz.score += 1;
    quiz.feedback = (option.correct ? "回答正确！" : "答错啦，正确答案是「" + item.options.find((o) => o.correct).text + "」。") + quizExplanation(item);
    renderQuiz();
  }
  function nextQuiz() {
    if (!quiz || quiz.done || !quiz.locked) return;
    if (quiz.index < quiz.items.length - 1) {
      quiz.index += 1;
      quiz.locked = false;
      quiz.selectedIndex = -1;
      quiz.feedback = "";
      renderQuiz();
      return;
    }
    quiz.done = true;
    saved.quiz.plays += 1;
    saved.quiz.correct += quiz.score;
    saved.quiz.total += quiz.items.length;
    if (quiz.score > saved.quiz.best) saved.quiz.best = quiz.score;
    saveState();
    renderQuiz();
  }
  function renderQuiz() {
    const title = $("#cnQuizTitle");
    const meta = $("#cnQuizMeta");
    const question = $("#cnQuizQuestion");
    const optionsBox = $("#cnQuizOptions");
    const feedback = $("#cnQuizFeedback");
    const nextBtn = $("#cnQuizNext");
    const stats = $("#cnQuizStats");
    if (!title || !meta || !question || !optionsBox || !feedback || !nextBtn) return;
    if (!quiz || quiz.grade !== currentGrade || !quiz.items.length) startQuiz();
    if (stats) {
      stats.textContent = "已闯关 " + saved.quiz.plays + " 次 · 历史最佳 " + saved.quiz.best + " 分 · 累计正确 " + saved.quiz.correct + "/" + saved.quiz.total;
    }
    if (quiz.done) {
      const rate = quiz.items.length ? Math.round((quiz.score / quiz.items.length) * 100) : 0;
      title.textContent = "闯关完成";
      meta.textContent = "本次得分 " + quiz.score + " / " + quiz.items.length + " · 正确率 " + rate + "%";
      question.innerHTML = "<b>" + (rate >= 80 ? "太棒了，生字越来越熟！" : rate >= 60 ? "不错，继续巩固薄弱字。" : "别灰心，再来一轮会更稳。") + "</b>";
      optionsBox.innerHTML = "";
      feedback.textContent = "点击「再来一轮」随机生成新的题目。";
      feedback.className = "cn-quiz-feedback";
      nextBtn.disabled = true;
      nextBtn.textContent = "下一题";
      return;
    }
    const item = quiz.items[quiz.index];
    title.textContent = item.hint;
    meta.textContent = "第 " + (quiz.index + 1) + " / " + quiz.items.length + " 题 · 得分 " + quiz.score;
    question.innerHTML = "<b>" + esc(item.question) + "</b>";
    optionsBox.innerHTML = item.options.map((option, i) => {
      let cls = "cn-quiz-option";
      if (quiz.locked) {
        if (option.correct) cls += " right";
        else if (i === quiz.selectedIndex) cls += " wrong";
        else cls += " dim";
      }
      return '<button class="' + cls + '" type="button" data-cn-quiz-option="' + i + '">' + esc(option.text) + "</button>";
    }).join("");
    feedback.textContent = quiz.feedback;
    feedback.className = "cn-quiz-feedback" + (quiz.locked ? (quiz.items[quiz.index].options[quiz.selectedIndex].correct ? " good" : " bad") : "");
    nextBtn.disabled = !quiz.locked;
    nextBtn.textContent = quiz.index === quiz.items.length - 1 ? "查看成绩" : "下一题";
  }
  function syncPracticeMode() {
    document.querySelectorAll("[data-cn-practice]").forEach((button) => {
      const on = button.dataset.cnPractice === practiceMode;
      button.classList.toggle("active", on);
      button.setAttribute("aria-selected", String(on));
    });
    const writeWrap = $("#cnPracticeWrite");
    const quizWrap = $("#cnPracticeQuiz");
    if (writeWrap) writeWrap.hidden = practiceMode !== "write";
    if (quizWrap) quizWrap.hidden = practiceMode !== "quiz";
  }
  function renderPractice() {
    syncPracticeMode();
    if (practiceMode === "quiz") renderQuiz();
    else renderPrompt();
  }
  function setPracticeMode(mode) {
    practiceMode = mode === "quiz" ? "quiz" : "write";
    renderPractice();
  }

  function renderHistory() {
    const box = $("#cnHistory");
    if (!box) return;
    box.innerHTML = saved.sentences.length ? saved.sentences.slice().reverse().map((item) => {
      const meta = [item.word, item.date].filter(Boolean).join(" · ");
      return '<div class="cn-history-item">' + esc(item.text) + (meta ? '<small>' + esc(meta) + '</small>' : "") + '</div>';
    }).join("") : '<p class="chinese-empty">还没有保存的句子，写下第一句吧！</p>';
  }
  function showTab(tab) {
    activeTab = tab;
    document.querySelectorAll("[data-cn-tab]").forEach((button) => {
      const on = button.dataset.cnTab === tab;
      button.classList.toggle("active", on);
      button.setAttribute("aria-selected", String(on));
    });
    $("#cnCharacters").hidden = tab !== "characters";
    $("#cnSentences").hidden = tab !== "sentences";
    $("#cnPractice").hidden = tab !== "practice";
    $("#cnVocab").hidden = tab !== "vocab";
    $("#cnSearch").hidden = tab === "practice";
    $("#cnCount").hidden = tab === "practice";
    $("#cnSearch").value = "";
    if (tab === "characters") renderCharacters();
    if (tab === "sentences") renderSentences();
    if (tab === "vocab") renderVocab();
    if (tab === "practice") { renderHistory(); renderPractice(); }
  }
  function renderPrompt() {
    $("#cnPromptWord").textContent = prompts[currentPrompt];
    $("#cnPromptTitle").textContent = "用“" + prompts[currentPrompt] + "”写一句话";
    $("#cnPromptText").textContent = "想一想这个词语或句式的意思，再写一个完整、通顺的句子。";
    $("#cnAnswer").value = "";
  }
  function renderChineseZone() {
    const gradeSelect = $("#gradeSelect");
    currentGrade = Math.max(1, Math.min(6, Number(gradeSelect ? gradeSelect.value : 1) || 1));
    loadState();
    if (unitIndex >= unitChunks().length) unitIndex = -1;
    $("#chineseGradeNote").textContent = "人教版学习方向 · " + gradeName(currentGrade) + " · 基础练习";
    showTab(activeTab);
  }
  document.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-cn-tab]");
    if (tab) { showTab(tab.dataset.cnTab); return; }
    const practiceModeBtn = event.target.closest("[data-cn-practice]");
    if (practiceModeBtn) { setPracticeMode(practiceModeBtn.dataset.cnPractice); return; }
    const quizOption = event.target.closest("[data-cn-quiz-option]");
    if (quizOption) { answerQuiz(Number(quizOption.dataset.cnQuizOption)); return; }
    if (event.target.closest("#cnQuizNext")) { nextQuiz(); return; }
    if (event.target.closest("#cnQuizRestart")) { startQuiz(); renderQuiz(); return; }
    const unitChip = event.target.closest("[data-cn-unit]");
    if (unitChip) { unitIndex = Number(unitChip.dataset.cnUnit); renderCharacters(); return; }
    const card = event.target.closest(".cn-char-card");
    if (card && !event.target.closest("button")) {
      const ch = card.dataset.cnChar;
      const w = currentWords().find((x) => x[0] === ch);
      if (w) { openCharModal(w); return; }
    }
    const master = event.target.closest("[data-cn-master]");
    if (master) {
      const char = master.dataset.cnMaster;
      saved.mastered = saved.mastered.includes(char) ? saved.mastered.filter((x) => x !== char) : saved.mastered.concat(char);
      saveState(); renderCharacters(false); return;
    }
    const speak = event.target.closest("[data-cn-speak]");
    if (speak) { speakCn(speak.dataset.cnSpeak); return; }
    const vocabBtn = event.target.closest("[data-cn-vocab]");
    if (vocabBtn) { toggleCardVocab(vocabBtn.dataset.cnVocab); return; }
    const vSpeak = event.target.closest("[data-cn-vspeak]");
    if (vSpeak) {
      const text = vSpeak.dataset.cnVex ? vSpeak.dataset.cnVex + "。" + vSpeak.dataset.cnVspeak : vSpeak.dataset.cnVspeak;
      speakCn(text);
      return;
    }
    const vDone = event.target.closest("[data-cn-vdone]");
    if (vDone) { updateVocab(vDone.dataset.cnVdone, { done: !saved.vocab.find((v) => v.w === vDone.dataset.cnVdone)?.done }); return; }
    const vDel = event.target.closest("[data-cn-vdel]");
    if (vDel) {
      saved.vocab = saved.vocab.filter((v) => v.w !== vDel.dataset.cnVdel);
      saveState(); renderVocab(); return;
    }
    if (event.target.closest("#cnVocabAdd")) { addCustomVocab(); return; }
    if (event.target.closest("#cnNewPrompt")) {
      currentPrompt = (currentPrompt + 1) % prompts.length; renderPrompt(); return;
    }
    if (event.target.closest("#cnSaveAnswer")) {
      const text = ($("#cnAnswer").value || "").trim();
      if (text.length < 4) { $("#cnPracticeNote").textContent = "再多写几个字，试着组成一个完整的句子吧。"; return; }
      saved.sentences.push({ text, word: prompts[currentPrompt], date: new Date().toLocaleDateString("zh-CN") });
      saved.sentences = saved.sentences.slice(-30);
      saveState(); renderHistory();
      $("#cnPracticeNote").textContent = "保存成功！继续练习，让表达越来越清楚。";
    }
  });
  document.addEventListener("input", (event) => {
    if (event.target && event.target.id === "cnSearch") renderActive();
  });
  document.addEventListener("DOMContentLoaded", () => {
    const gradeSelect = $("#gradeSelect");
    if (gradeSelect) gradeSelect.addEventListener("change", () => {
      if (location.hash.startsWith("#/chinese")) renderChineseZone();
    });
  }, { once: true });
  window.addEventListener("hashchange", () => { if (modalEl && !modalEl.hidden) closeCharModal(); });
  window.renderChineseZone = renderChineseZone;
  if (location.hash.startsWith("#/chinese")) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderChineseZone, { once: true });
    else renderChineseZone();
  }
})();
