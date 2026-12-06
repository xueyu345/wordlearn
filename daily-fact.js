(function () {
  "use strict";

  const FACT_KEY = "wordlearn_daily_fact_v1";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

  // 科普知识库 - 与英语主题相关的趣味知识
  const FACTS = [
    // 动物类
    {
      category: "animals",
      title: "海豚的秘密",
      fact: "你知道吗？海豚睡觉时只闭上一只眼睛，另一半大脑还在工作，这样它们就能保持呼吸和警惕危险！",
      icon: "🐬",
      color: "#4FC3F7"
    },
    {
      category: "animals",
      title: "猫咪的呼噜声",
      fact: "猫咪的呼噜声不仅表示开心，还是一种自我疗愈的方式。呼噜的频率能帮助它们骨骼愈合和缓解疼痛。",
      icon: "🐱",
      color: "#FFB74D"
    },
    {
      category: "animals",
      title: "蚂蚁的力量",
      fact: "一只蚂蚁能举起比自己重50倍的物体！相当于一个人举起一辆小汽车。它们的秘密在于特殊的肌肉结构。",
      icon: "🐜",
      color: "#8D6E63"
    },
    {
      category: "animals",
      title: "章鱼的智慧",
      fact: "章鱼有三颗心脏！两颗给鳃供血，一颗给全身。它们的血是蓝色的，因为含有铜而不是铁。",
      icon: "🐙",
      color: "#9C27B0"
    },
    // 食物类
    {
      category: "food",
      title: "香蕉的秘密",
      fact: "香蕉其实是浆果，但草莓不是！从植物学角度看，浆果是由单一子房发育而来，而草莓是由花托膨大形成的。",
      icon: "🍌",
      color: "#FFEB3B"
    },
    {
      category: "food",
      title: "蜂蜜的保鲜",
      fact: "蜂蜜几乎永远不会变质！考古学家在埃及古墓中发现的3000年前的蜂蜜仍然可以食用。它的低水分和酸性环境让细菌无法生存。",
      icon: "🍯",
      color: "#FFC107"
    },
    {
      category: "food",
      title: "巧克力能量",
      fact: "一块巧克力比一张A4纸的能量还高！巧克力含有高糖分和脂肪，是人类最容易获得“快乐”的食物之一。",
      icon: "🍫",
      color: "#795548"
    },
    // 自然类
    {
      category: "nature",
      title: "彩虹的魔法",
      fact: "彩虹其实是一个完整的圆！我们在地面上只能看到半圆，因为另一半被地面挡住了。从飞机上可以看到完整的圆形彩虹。",
      icon: "🌈",
      color: "#E91E63"
    },
    {
      category: "nature",
      title: "云的重量",
      fact: "一朵普通的积云重约500吨！相当于100头大象的重量。因为它们由无数微小的水滴组成，所以能在空中漂浮。",
      icon: "☁️",
      color: "#90CAF9"
    },
    {
      category: "nature",
      title: "星星的数量",
      fact: "银河系中有约1000亿到4000亿颗恒星！即使每晚看到1000颗星星，也需要3000万年才能看完银河系的一半。",
      icon: "⭐",
      color: "#FFD54F"
    },
    // 身体类
    {
      category: "body",
      title: "神奇的唾液",
      fact: "人一生中产生的唾液可以填满两个游泳池！唾液不仅帮助消化，还含有抗菌物质，能保护口腔健康。",
      icon: "😛",
      color: "#F48FB1"
    },
    {
      category: "body",
      title: "血管的长度",
      fact: "如果把人体内所有血管连起来，长度约10万公里，可以绕地球两圈半！最细的毛细血管只有一根头发丝的十分之一粗。",
      icon: "❤️",
      color: "#EF5350"
    },
    {
      category: "body",
      title: "大脑的耗能",
      fact: "大脑只占体重的2%，却消耗了20%的能量！它每秒处理的信息量相当于400万台电脑，是人体最“贪吃”的器官。",
      icon: "🧠",
      color: "#CE93D8"
    },
    // 科技类
    {
      category: "tech",
      title: "第一台电脑",
      fact: "世界上第一台电子计算机ENIAC重达27吨，占地170平方米，但计算能力还不如现在的计算器！它发明于1946年。",
      icon: "💻",
      color: "#64B5F6"
    },
    {
      category: "tech",
      title: "光的旅行",
      fact: "太阳光到达地球需要8分20秒！也就是说，你看到的阳光是8分钟前发出的。如果太阳突然熄灭，我们要8分钟后才知道。",
      icon: "☀️",
      color: "#FFCA28"
    },
    {
      category: "tech",
      title: "WiFi的秘密",
      fact: "WiFi其实没有“Fi”！这个词是“Wireless Fidelity”（无线保真）的缩写，但后来被误传成了WiFi。它只是一个商标名称。",
      icon: "📶",
      color: "#81C784"
    },
    // 环保类
    {
      category: "environment",
      title: "塑料的寿命",
      fact: "一个塑料瓶需要450年才能完全分解！这意味着你现在扔的塑料瓶，到你第15代子孙时还在地球上。让我们一起减少塑料使用吧！",
      icon: "♻️",
      color: "#4CAF50"
    },
    {
      category: "environment",
      title: "树木的价值",
      fact: "一棵成熟的树每年能吸收22公斤二氧化碳，释放足够两个人呼吸一年的氧气！种一棵树就是为地球加一台“空气净化器”。",
      icon: "🌳",
      color: "#66BB6A"
    },
    {
      category: "environment",
      title: "水的循环",
      fact: "你今天喝的水，可能曾经被恐龙喝过！地球上的水已经在自然界循环了数十亿年，总量几乎没有变化。",
      icon: "💧",
      color: "#29B6F6"
    }
  ];

  const css = [
    ".wl-fact-card{margin:0 0 20px;padding:20px;border:1px solid var(--line);border-radius:24px;background:linear-gradient(135deg,#FFF9E6,#F4F0FF);box-shadow:var(--shadow-sm)}",
    ".wl-fact-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}",
    ".wl-fact-title{display:flex;align-items:center;gap:10px}.wl-fact-title-icon{width:44px;height:44px;display:grid;place-items:center;border-radius:16px;background:#FFF3D9;font-size:24px}",
    ".wl-fact-title strong{font-size:17px}.wl-fact-title small{display:block;margin-top:3px;color:var(--muted);font-size:11px}",
    ".wl-fact-refresh{min-height:36px;padding:0 14px;border-radius:99px;background:#fff;border:1px solid rgba(112,87,245,.15);color:#6552C8;font-size:11px;font-weight:800}",
    ".wl-fact-content{padding:16px;border-radius:18px;background:#fff;border:1px solid rgba(240,230,216,.9)}",
    ".wl-fact-text{font-size:13px;line-height:1.8;color:#4A4158}",
    ".wl-fact-text em{font-style:normal;color:#7057F5;font-weight:600}",
    ".wl-fact-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px}",
    ".wl-fact-counter{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:11px}",
    ".wl-fact-nav{display:flex;gap:6px}",
    ".wl-fact-nav button{width:32px;height:32px;border-radius:50%;background:#F6F2FF;color:#6552C8;font-weight:900}",
    ".wl-fact-nav button:disabled{opacity:.35;cursor:default}",
    ".wl-fact-empty{padding:30px;text-align:center;color:var(--muted);font-size:12px;border:1px dashed var(--line);border-radius:16px;background:rgba(255,255,255,.55)}",
    "@media(max-width:760px){.wl-fact-card{padding:16px;border-radius:20px}.wl-fact-title-icon{width:38px;height:38px;font-size:20px}.wl-fact-title strong{font-size:15px}}"
  ].join("");

  function readStore() {
    try {
      return JSON.parse(localStorage.getItem(FACT_KEY) || "{}") || {};
    } catch (_) {
      return {};
    }
  }

  function writeStore(data) {
    try {
      localStorage.setItem(FACT_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function getRandomFact(excludeIds = []) {
    const available = FACTS.filter(f => !excludeIds.includes(f.category + f.title));
    if (available.length === 0) return FACTS[Math.floor(Math.random() * FACTS.length)];
    return available[Math.floor(Math.random() * available.length)];
  }

  function getTodayFact() {
    const store = readStore();
    const today = new Date().toDateString();
    
    if (store.date === today && store.currentFact) {
      // 同一天显示同一个知识
      const fact = FACTS.find(f => f.category + f.title === store.currentFact);
      if (fact) return { fact, viewed: store.viewed || [] };
    }
    
    // 新的一天，随机选择
    const fact = getRandomFact(store.viewed || []);
    store.date = today;
    store.currentFact = fact.category + fact.title;
    store.viewed = (store.viewed || []).concat([fact.category + fact.title]).slice(-20); // 只保留最近20个
    writeStore(store);
    
    return { fact, viewed: store.viewed };
  }

  function renderFact(fact, index, total) {
    const iconStyle = fact.color ? `background: linear-gradient(145deg, ${fact.color}40, ${fact.color}20)` : '';
    return `
      <div class="wl-fact-head">
        <div class="wl-fact-title">
          <span class="wl-fact-title-icon" style="${iconStyle}" aria-hidden="true">${esc(fact.icon)}</span>
          <div>
            <strong>${esc(fact.title)}</strong>
            <small>每日小知识 · ${fact.category === 'animals' ? '动物' : fact.category === 'food' ? '食物' : fact.category === 'nature' ? '自然' : fact.category === 'body' ? '身体' : fact.category === 'tech' ? '科技' : '环保'}</small>
          </div>
        </div>
        <button class="wl-fact-refresh" type="button" data-fact-refresh aria-label="换一个">🔄 换一个</button>
      </div>
      <div class="wl-fact-content">
        <p class="wl-fact-text">${esc(fact.fact)}</p>
      </div>
      <div class="wl-fact-footer">
        <div class="wl-fact-counter">
          <span>已看 ${index + 1} / ${total}</span>
        </div>
        <div class="wl-fact-nav">
          <button type="button" data-fact-prev aria-label="上一个" ${index === 0 ? 'disabled' : ''}>‹</button>
          <button type="button" data-fact-next aria-label="下一个" ${index >= total - 1 ? 'disabled' : ''}>›</button>
        </div>
      </div>
    `;
  }

  function mount() {
    const view = $("#view-dashboard");
    const workbench = view && $(".wl-workbench", view);
    if (!view || !workbench || $(".wl-fact-card", view)) return;

    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    const card = document.createElement("section");
    card.className = "wl-fact-card";
    card.setAttribute("aria-label", "每日科普知识");

    const { fact, viewed } = getTodayFact();
    const index = Math.max(0, viewed.indexOf(fact.category + fact.title));
    card.innerHTML = renderFact(fact, index, viewed.length);

    // 插入到工作台之后
    workbench.parentNode.insertBefore(card, workbench.nextSibling);

    // 事件绑定
    let currentIndex = index;
    let currentViewed = [...viewed];

    card.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

      if (btn.hasAttribute("data-fact-refresh")) {
        // 换一个
        const newFact = getRandomFact(currentViewed);
        const factId = newFact.category + newFact.title;
        const known = currentViewed.indexOf(factId);
        if (known === -1) {
          currentViewed.push(factId);
          currentIndex = currentViewed.length - 1;
        } else {
          currentIndex = known;
        }
        card.innerHTML = renderFact(newFact, currentIndex, currentViewed.length);
        
        // 更新存储
        const store = readStore();
        store.viewed = currentViewed;
        store.currentFact = newFact.category + newFact.title;
        writeStore(store);
      }

      if (btn.hasAttribute("data-fact-prev")) {
        // 上一个
        if (currentIndex > 0) {
          currentIndex--;
          const factId = currentViewed[currentIndex];
          const fact = FACTS.find(f => f.category + f.title === factId);
          if (fact) {
            card.innerHTML = renderFact(fact, currentIndex, currentViewed.length);
          }
        }
      }

      if (btn.hasAttribute("data-fact-next")) {
        // 下一个
        if (currentIndex < currentViewed.length - 1) {
          currentIndex++;
          const factId = currentViewed[currentIndex];
          const fact = FACTS.find(f => f.category + f.title === factId);
          if (fact) {
            card.innerHTML = renderFact(fact, currentIndex, currentViewed.length);
          }
        }
      }
    });
  }

  // 在页面加载后挂载；工作台若尚未就绪（比如脚本顺序变化），
  // 路由切到仪表盘时再补挂一次
  let mounted = false;
  function tryMount() {
    if (mounted) return;
    const view = $("#view-dashboard");
    if (!view || !$(".wl-workbench", view) || $(".wl-fact-card", view)) return;
    mounted = true;
    mount();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", tryMount);
  } else {
    tryMount();
  }
  window.addEventListener("hashchange", () => {
    if ((location.hash || "") === "#/dashboard" || (location.hash || "") === "#/home") tryMount();
  });
  // 首屏没有 hashchange，延时补挂一次，避免工作台晚就绪时卡片不出现
  setTimeout(tryMount, 400);
})();
