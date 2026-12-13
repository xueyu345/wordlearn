/* 知小兜 · 语文教材版本元数据
 * 与 books-en.js 对应：只说明「哪个年级、哪一册、有哪些单元和课文」，
 * 真正的生字在 words-*.js 里（按书注册，见下方 dataKey / dataVar）。
 * 语文专区按「当前年级 + 上下册」自动选择对应教材；没有收录的年级/册次走通用示例。
 */
window.CN_BOOKS = [
  {
    id: "renjiao-g1s",
    name: "人教版 · 语文一年级上册",
    short: "人教一上",
    publisher: "人民教育出版社",
    note: "《义务教育教科书·语文》一年级上册（2022 年版课标修订），8 个单元、28 课，识字表 280 字（另含 4 个多音字）、写字表 100 字，逐字录入。",
    grade: 1,
    term: "上",
    color: "#7BAE5B",
    units: 8,
    lessons: 28,
    chars: 284,
    dataVar: "CN_G1S_UNITS"
  },
  {
    id: "renjiao-g1x",
    name: "人教版 · 语文一年级下册",
    short: "人教一下",
    publisher: "人民教育出版社",
    note: "《义务教育教科书·语文》一年级下册（2022 年版课标修订），8 个单元、28 课，识字表 413 字、写字表 200 字（82 字为写字表独有），逐字录入。",
    grade: 1,
    term: "下",
    color: "#5B9BD5",
    units: 8,
    lessons: 28,
    chars: 501,
    dataVar: "CN_G1X_UNITS"
  },
  {
    id: "renjiao-g2s",
    name: "人教版 · 语文二年级上册",
    short: "人教二上",
    publisher: "人民教育出版社",
    note: "《义务教育教科书·语文》二年级上册（2022 年版课标修订），8 个单元、23 课，识字表 460 字（另含 22 个多音字）、写字表 250 字，逐字录入。",
    grade: 2,
    term: "上",
    color: "#8BC34A",
    units: 8,
    lessons: 23,
    chars: 617,
    dataVar: "CN_G2S_UNITS"
  },
  {
    id: "renjiao-g2x",
    name: "人教版 · 语文二年级下册",
    short: "人教二下",
    publisher: "人民教育出版社",
    note: "《义务教育教科书·语文》二年级下册（2022 年版课标修订），8 个单元、24 课，识字表 449 字（另含 15 个多音字）、写字表 250 字，逐字录入。",
    grade: 2,
    term: "下",
    color: "#4CAF50",
    units: 8,
    lessons: 24,
    chars: 595,
    dataVar: "CN_G2X_UNITS"
  },
  {
    id: "renjiao-g3s",
    name: "人教版 · 语文三年级上册",
    short: "人教三上",
    publisher: "人民教育出版社",
    note: "《义务教育教科书·语文》三年级上册（2022 年版课标修订），8 个单元、26 课，识字表 250 字（另含 27 个多音字）、写字表 250 字（153 字为写字表独有），逐字录入。",
    grade: 3,
    term: "上",
    color: "#FF9800",
    units: 8,
    lessons: 26,
    chars: 430,
    dataVar: "CN_G3S_UNITS"
  },
  {
    id: "renjiao-g3x",
    name: "人教版 · 语文三年级下册",
    short: "人教三下",
    publisher: "人民教育出版社",
    note: "《义务教育教科书·语文》三年级下册（2022 年版课标修订），8 个单元、27 课，识字表 250 字（另含 25 个多音字）、写字表 250 字（130 字为写字表独有），逐字录入。",
    grade: 3,
    term: "下",
    color: "#F57C00",
    units: 8,
    lessons: 27,
    chars: 405,
    dataVar: "CN_G3X_UNITS"
  },
  {
    id: "tuzhongdian",
    name: "涂重点 · 语文五年级上册",
    short: "涂重点",
    publisher: "海豚出版社 · 优翼新领程",
    note: "《涂重点》语文五年级上册（2026 秋季），全书 8 个单元、25 篇课文，生字取自书末写字表（一类生字）",
    grade: 5,
    term: "上",
    color: "#E8734A",
    units: 8,
    lessons: 25,
    chars: 218,
    dataVar: "TZCN_UNITS",
    outline: [
    {
      unit: 1,
      theme: "万物有灵",
      focus: "初步体会文章借助具体事物表达的思想感情；写一种心爱的事物，表达自己的感情。",
      lessons: [
        { no: 1, title: "桂花雨", page: 2, star: false },
        { no: 2, title: "落花生", page: 6, star: false },
        { no: 3, title: "珍珠鸟", page: 9, star: true }
      ]
    },
    {
      unit: 2,
      theme: "阅读策略",
      focus: "学习提高阅读速度的方法；结合具体事例写出人物的特点。",
      lessons: [
        { no: 4, title: "冀中的地道战", page: 18, star: false },
        { no: 5, title: "将相和", page: 23, star: false },
        { no: 6, title: "什么比猎豹的速度更快", page: 30, star: false },
        { no: 7, title: "“诺曼底号”遇难记", page: 35, star: false }
      ]
    },
    {
      unit: 3,
      theme: "民间故事",
      focus: "了解故事内容，并创造性复述；按照自己的想法新编故事。",
      lessons: [
        { no: 8, title: "猎人海力布", page: 48, star: false },
        { no: 9, title: "牛郎织女（一）", page: 53, star: false },
        { no: 10, title: "牛郎织女（二）", page: 60, star: true }
      ]
    },
    {
      unit: 4,
      theme: "爱国情怀",
      focus: "结合资料，深入体会文章表达的思想感情；学习列提纲，理清习作思路。",
      lessons: [
        { no: 11, title: "古诗三首", page: 73, star: false },
        { no: 12, title: "少年中国说（节选）", page: 77, star: false },
        { no: 13, title: "圆明园的毁灭", page: 80, star: false },
        { no: 14, title: "梅兰芳蓄须明志", page: 85, star: true }
      ]
    },
    {
      unit: 5,
      theme: "习作单元",
      focus: "阅读简单的说明性文章，了解基本的说明方法；搜集资料，把某一种事物介绍清楚。",
      lessons: [
        { no: 15, title: "太阳", page: 94, star: false },
        { no: 16, title: "金字塔", page: 98, star: false }
      ]
    },
    {
      unit: 6,
      theme: "舐犊情深",
      focus: "体会文章细节描写中蕴含的情感；用恰当的语言表达自己的看法和感受。",
      lessons: [
        { no: 17, title: "慈母情深", page: 109, star: false },
        { no: 18, title: "父爱之舟", page: 114, star: false },
        { no: 19, title: "航天员写给孩子的信", page: 119, star: true }
      ]
    },
    {
      unit: 7,
      theme: "自然之趣",
      focus: "运用多种方法品味文章语言，记录阅读感受；写出景物的特点。",
      lessons: [
        { no: 20, title: "古诗三首", page: 129, star: false },
        { no: 21, title: "第一场雪", page: 133, star: false },
        { no: 22, title: "白鹭", page: 137, star: false }
      ]
    },
    {
      unit: 8,
      theme: "读书明智",
      focus: "根据需要梳理信息，把握内容要点；根据表达的需要，分段表述，突出重点。",
      lessons: [
        { no: 23, title: "古人谈读书", page: 146, star: false },
        { no: 24, title: "忆读书", page: 149, star: false },
        { no: 25, title: "走遍天下书为侣", page: 155, star: true }
      ]
    }
    ]
  }
];
