"use strict";
/*
 * 大学英语四级高频词（50词）
 * WORDS 数组：每个词包含单词、音标、词性、中文释义、英文例句、例句翻译
 * DETAIL 映射：按单词存储构词法和同族词（点击"不认识"时展开）
 */

const WORDS = [
  { word: "ability", ipa: "/əˈbɪləti/", pos: "n.", zh: "能力，才能", en: "She has the ability to solve problems.", cn: "她有解决问题的能力。" },
  { word: "absent", ipa: "/ˈæbsənt/", pos: "adj.", zh: "缺席的，不在的", en: "He was absent from school yesterday.", cn: "他昨天没来上学。" },
  { word: "accept", ipa: "/əkˈsept/", pos: "v.", zh: "接受，同意", en: "I accept your invitation.", cn: "我接受你的邀请。" },
  { word: "accident", ipa: "/ˈæksɪdənt/", pos: "n.", zh: "事故，意外", en: "A car accident happened on the road.", cn: "路上发生了一起车祸。" },
  { word: "achieve", ipa: "/əˈtʃiːv/", pos: "v.", zh: "实现，达到", en: "You can achieve your goals with hard work.", cn: "通过努力你可以实现目标。" },
  { word: "active", ipa: "/ˈæktɪv/", pos: "adj.", zh: "活跃的，积极的", en: "My grandfather stays active every day.", cn: "我爷爷每天都保持活跃。" },
  { word: "actual", ipa: "/ˈæktʃuəl/", pos: "adj.", zh: "实际的，真实的", en: "The actual cost was higher than expected.", cn: "实际成本比预期高。" },
  { word: "address", ipa: "/əˈdres/", pos: "n.", zh: "地址，演讲", en: "Please write your address on the form.", cn: "请在表格上写下你的地址。" },
  { word: "admire", ipa: "/ədˈmaɪə(r)/", pos: "v.", zh: "钦佩，赞赏", en: "I admire your courage.", cn: "我钦佩你的勇气。" },
  { word: "admit", ipa: "/ədˈmɪt/", pos: "v.", zh: "承认，准许进入", en: "He admitted his mistake.", cn: "他承认了自己的错误。" },
  { word: "advantage", ipa: "/ədˈvɑːntɪdʒ/", pos: "n.", zh: "优势，利益", en: "Reading books has many advantages.", cn: "读书有很多好处。" },
  { word: "affect", ipa: "/əˈfekt/", pos: "v.", zh: "影响，感动", en: "The weather affects my mood.", cn: "天气影响我的心情。" },
  { word: "afford", ipa: "/əˈfɔːd/", pos: "v.", zh: "买得起，承担得起", en: "I can afford to buy a new phone.", cn: "我买得起新手机。" },
  { word: "afraid", ipa: "/əˈfreɪd/", pos: "adj.", zh: "害怕的，担心的", en: "Don't be afraid of making mistakes.", cn: "别害怕犯错。" },
  { word: "agree", ipa: "/əˈɡriː/", pos: "v.", zh: "同意，赞成", en: "I agree with your opinion.", cn: "我同意你的观点。" },
  { word: "agriculture", ipa: "/ˈæɡrɪkʌltʃə(r)/", pos: "n.", zh: "农业，农学", en: "Agriculture is important for our country.", cn: "农业对我们国家很重要。" },
  { word: "ahead", ipa: "/əˈhed/", pos: "adv.", zh: "在前，向前", en: "Go straight ahead.", cn: "一直往前走。" },
  { word: "aim", ipa: "/eɪm/", pos: "n.", zh: "目标，瞄准", en: "My aim is to learn English well.", cn: "我的目标是学好英语。" },
  { word: "alarm", ipa: "/əˈlɑːm/", pos: "n.", zh: "警报，闹钟", en: "The alarm woke me up at seven.", cn: "闹钟在七点叫醒了我。" },
  { word: "alive", ipa: "/əˈlaɪv/", pos: "adj.", zh: "活着的，有活力的", en: "The fish is still alive.", cn: "这条鱼还活着。" },
  { word: "allow", ipa: "/əˈlaʊ/", pos: "v.", zh: "允许，准许", en: "Smoking is not allowed here.", cn: "这里不允许吸烟。" },
  { word: "alone", ipa: "/əˈləʊn/", pos: "adj.", zh: "单独的，孤独的", en: "She lives alone in the city.", cn: "她独自在城市生活。" },
  { word: "aloud", ipa: "/əˈlaʊd/", pos: "adv.", zh: "大声地，出声地", en: "Please read the text aloud.", cn: "请大声朗读课文。" },
  { word: "amaze", ipa: "/əˈmeɪz/", pos: "v.", zh: "使吃惊，使惊叹", en: "Her progress amazed the teacher.", cn: "她的进步让老师惊讶。" },
  { word: "ambition", ipa: "/æmˈbɪʃn/", pos: "n.", zh: "雄心，野心", en: "His ambition is to become a doctor.", cn: "他的志向是当医生。" },
  { word: "ambulance", ipa: "/ˈæmbjələns/", pos: "n.", zh: "救护车", en: "The ambulance arrived quickly.", cn: "救护车很快就到了。" },
  { word: "amount", ipa: "/əˈmaʊnt/", pos: "n.", zh: "数量，金额", en: "A large amount of money was spent.", cn: "花了很大一笔钱。" },
  { word: "amuse", ipa: "/əˈmjuːz/", pos: "v.", zh: "逗乐，娱乐", en: "The cartoon amused the children.", cn: "动画片逗乐了孩子们。" },
  { word: "analyze", ipa: "/ˈænəlaɪz/", pos: "v.", zh: "分析，分解", en: "We need to analyze the data carefully.", cn: "我们需要仔细分析数据。" },
  { word: "ancient", ipa: "/ˈeɪnʃənt/", pos: "adj.", zh: "古代的，古老的", en: "This is an ancient building.", cn: "这是一座古建筑。" },
  { word: "anger", ipa: "/ˈæŋɡə(r)/", pos: "n.", zh: "愤怒，生气", en: "Her anger showed on her face.", cn: "她的脸上流露出愤怒。" },
  { word: "angle", ipa: "/ˈæŋɡl/", pos: "n.", zh: "角度，角", en: "The camera angle is perfect.", cn: "拍摄角度很完美。" },
  { word: "angry", ipa: "/ˈæŋɡri/", pos: "adj.", zh: "生气的，愤怒的", en: "Why are you so angry?", cn: "你为什么这么生气？" },
  { word: "animal", ipa: "/ˈænɪml/", pos: "n.", zh: "动物", en: "Dogs are loyal animals.", cn: "狗是忠诚的动物。" },
  { word: "announce", ipa: "/əˈnaʊns/", pos: "v.", zh: "宣布，通告", en: "They announced the good news.", cn: "他们宣布了这个好消息。" },
  { word: "annoy", ipa: "/əˈnɔɪ/", pos: "v.", zh: "使恼怒，打扰", en: "The noise annoys me.", cn: "噪音让我很烦。" },
  { word: "annual", ipa: "/ˈænjuəl/", pos: "adj.", zh: "每年的，年度的", en: "The annual meeting is in December.", cn: "年度会议在十二月举行。" },
  { word: "another", ipa: "/əˈnʌðə(r)/", pos: "adj.", zh: "另一个，又一个", en: "Would you like another cup of tea?", cn: "你想再来一杯茶吗？" },
  { word: "answer", ipa: "/ˈɑːnsə(r)/", pos: "n.", zh: "答案，回答", en: "The answer to the question is simple.", cn: "这个问题的答案很简单。" },
  { word: "anxious", ipa: "/ˈæŋkʃəs/", pos: "adj.", zh: "焦虑的，渴望的", en: "She feels anxious about the exam.", cn: "她对考试感到焦虑。" },
  { word: "anyway", ipa: "/ˈeniweɪ/", pos: "adv.", zh: "无论如何，反正", en: "It's going to rain anyway.", cn: "反正都要下雨。" },
  { word: "apart", ipa: "/əˈpɑːt/", pos: "adv.", zh: "分开，相隔", en: "The two houses are far apart.", cn: "这两栋房子相距很远。" },
  { word: "apologize", ipa: "/əˈpɒlədʒaɪz/", pos: "v.", zh: "道歉，谢罪", en: "You should apologize to her.", cn: "你应该向她道歉。" },
  { word: "appear", ipa: "/əˈpɪə(r)/", pos: "v.", zh: "出现，似乎", en: "A rainbow appeared after the rain.", cn: "雨后出现了一道彩虹。" },
  { word: "apple", ipa: "/ˈæpl/", pos: "n.", zh: "苹果", en: "An apple a day keeps the doctor away.", cn: "一天一苹果，医生远离我。" },
  { word: "application", ipa: "/ˌæplɪˈkeɪʃn/", pos: "n.", zh: "申请，应用", en: "Please submit your application by Friday.", cn: "请在周五前提交你的申请。" },
  { word: "appoint", ipa: "/əˈpɔɪnt/", pos: "v.", zh: "任命，约定", en: "They appointed him as manager.", cn: "他们任命他为经理。" },
  { word: "appreciate", ipa: "/əˈpriːʃieɪt/", pos: "v.", zh: "感激，欣赏", en: "I appreciate your help.", cn: "我感激你的帮助。" },
  { word: "approach", ipa: "/əˈprəʊtʃ/", pos: "n.", zh: "方法，接近", en: "We need a new approach to this problem.", cn: "我们需要解决这个问题的新方法。" },
  { word: "appropriate", ipa: "/əˈprəʊpriət/", pos: "adj.", zh: "适当的，恰当的", en: "This dress is appropriate for the party.", cn: "这条裙子适合参加派对。" },
  { word: "approve", ipa: "/əˈpruːv/", pos: "v.", zh: "批准，赞成", en: "The manager approved the plan.", cn: "经理批准了这个计划。" },
  { word: "argue", ipa: "/ˈɑːɡjuː/", pos: "v.", zh: "争论，辩论", en: "Don't argue with your parents.", cn: "别和父母争吵。" }
];

const DETAIL = {
  ability: {
    formation: "able（能够的）+ -ity（名词后缀）",
    family: "able adj. 能够的 · enable v. 使能够 · unable adj. 不能的"
  },
  absent: {
    formation: "ab-（离开）+ sent（存在）",
    family: "absence n. 缺席 · absently adv. 心不在焉地"
  },
  accept: {
    formation: "ac-（向）+ cept（拿，取）",
    family: "acceptable adj. 可接受的 · acceptance n. 接受"
  },
  accident: {
    formation: "ac-（加强语气）+ cid（落下）+ -ent（名词后缀）",
    family: "accidental adj. 意外的 · accidentally adv. 意外地"
  },
  achieve: {
    formation: "a-（加强语气）+ chieve（词根，完成）",
    family: "achievement n. 成就 · achievable adj. 可实现的"
  },
  active: {
    formation: "act（行动）+ -ive（形容词后缀）",
    family: "action n. 行动 · activity n. 活动 · activate v. 激活"
  },
  actual: {
    formation: "act（行动）+ -ual（形容词后缀）",
    family: "actually adv. 实际上 · actuality n. 现状"
  },
  address: {
    formation: "ad-（向）+ dress（引导，指方向）",
    family: "addressee n. 收件人"
  },
  admire: {
    formation: "ad-（向）+ mire（惊奇，注视）",
    family: "admiration n. 钦佩 · admirable adj. 令人钦佩的"
  },
  admit: {
    formation: "ad-（向）+ mit（送，放出）",
    family: "admission n. 准许进入 · admittedly adv. 诚然"
  },
  advantage: {
    formation: "ad-（向）+ vant（前面）+ -age（名词后缀）",
    family: "advantageous adj. 有利的 · disadvantage n. 劣势"
  },
  affect: {
    formation: "af-（加强语气）+ fect（做，作用）",
    family: "affection n. 喜爱 · affectionate adj. 深情的"
  },
  afford: {
    formation: "af-（加强语气）+ ford（向前做）",
    family: "affordable adj. 买得起的"
  },
  afraid: {
    formation: "a-（加强语气）+ fraid（害怕）",
    family: "frightened adj. 受惊的"
  },
  agree: {
    formation: "a-（向）+ gree（ pleasing，令人高兴的）",
    family: "agreement n. 同意 · agreeable adj. 令人愉快的"
  },
  agriculture: {
    formation: "agri（田地）+ culture（耕作）",
    family: "agricultural adj. 农业的"
  },
  ahead: {
    formation: "a-（在）+ head（头，前部）",
    family: "无常见同族词"
  },
  aim: {
    formation: "源自古法语 aimier（瞄准）",
    family: "aimless adj. 无目标的"
  },
  alarm: {
    formation: "al-（向）+ arm（武器）",
    family: "alarming adj. 令人担忧的 · alarmed adj. 担心的"
  },
  alive: {
    formation: "a-（加强语气）+ live（生命）",
    family: "life n. 生命 · live v. 活着 · living adj. 活着的"
  },
  allow: {
    formation: "al-（向）+ low（许可）",
    family: "allowable adj. 可允许的 · allowance n. 津贴"
  },
  alone: {
    formation: "al-（全）+ one（一）",
    family: "lonely adj. 孤独的 · loneliness n. 孤独"
  },
  aloud: {
    formation: "a-（加强语气）+ loud（大声）",
    family: "loud adj. 大声的 · loudly adv. 大声地"
  },
  amaze: {
    formation: "a-（加强语气）+ maze（使迷惑）",
    family: "amazing adj. 令人惊讶的 · amazed adj. 感到惊讶的 · amazement n. 惊讶"
  },
  ambition: {
    formation: "ambi-（周围）+ tion（词根，追求）",
    family: "ambitious adj. 有雄心的"
  },
  ambulance: {
    formation: "ambul（行走）+ -ance（名词后缀）",
    family: "ambulant adj. 行走的"
  },
  amount: {
    formation: "a-（向）+ mount（上升）",
    family: "无常见同族词"
  },
  amuse: {
    formation: "a-（向）+ muse（缪斯，文艺女神）",
    family: "amusing adj. 有趣的 · amused adj. 被逗乐的 · amusement n. 娱乐"
  },
  analyze: {
    formation: "ana-（完全）+ lyze（分解）",
    family: "analysis n. 分析 · analyst n. 分析师 · analytical adj. 分析的"
  },
  ancient: {
    formation: "anci（古）+ -ent（形容词后缀）",
    family: "无常见同族词"
  },
  anger: {
    formation: "ang-（痛苦）+ -er（名词后缀）",
    family: "angry adj. 生气的 · angrily adv. 生气地"
  },
  angle: {
    formation: "源自拉丁语 angulus（角）",
    family: "angular adj. 有角的"
  },
  angry: {
    formation: "ang-（痛苦）+ -ry（形容词后缀）",
    family: "anger n. 愤怒 · angrily adv. 生气地"
  },
  animal: {
    formation: "anim（生命，气息）+ -al（名词后缀）",
    family: "animate v. 赋予生命 · animation n. 动画"
  },
  announce: {
    formation: "an-（向）+ nounce（报告）",
    family: "announcement n. 公告 · announcer n. 播音员"
  },
  annoy: {
    formation: "an-（向）+ noy（伤害）",
    family: "annoying adj. 令人恼火的 · annoyed adj. 恼火的 · annoyance n. 恼火"
  },
  annual: {
    formation: "ann（年）+ -ual（形容词后缀）",
    family: "annually adv. 每年地"
  },
  another: {
    formation: "an-（一个）+ other（其他的）",
    family: "other adj. 其他的 · otherwise adv. 否则"
  },
  answer: {
    formation: "an-（向）+ swer（发誓）",
    family: "无常见同族词"
  },
  anxious: {
    formation: "anx-（痛苦）+ -ious（形容词后缀）",
    family: "anxiety n. 焦虑 · anxiously adv. 焦虑地"
  },
  anyway: {
    formation: "any（任何）+ way（方式）",
    family: "any adj. 任何的 · anywhere adv. 任何地方"
  },
  apart: {
    formation: "a-（分离）+ part（部分）",
    family: "apartment n. 公寓"
  },
  apologize: {
    formation: "apo-（离开）+ log（说话）+ -ize（动词后缀）",
    family: "apology n. 道歉"
  },
  appear: {
    formation: "ap-（向）+ pear（出现）",
    family: "appearance n. 外表 · apparent adj. 明显的 · apparently adv. 显然"
  },
  apple: {
    formation: "源自古英语 æppel",
    family: "无常见同族词"
  },
  application: {
    formation: "apply（申请）+ -cation（名词后缀）",
    family: "apply v. 申请 · applicant n. 申请人 · applicable adj. 可适用的"
  },
  appoint: {
    formation: "ap-（向）+ point（指，指定）",
    family: "appointment n. 任命，约会"
  },
  appreciate: {
    formation: "ap-（向）+ preci（价值）+ -ate（动词后缀）",
    family: "appreciation n. 感激 · appreciative adj. 感激的"
  },
  approach: {
    formation: "ap-（向）+ proach（靠近）",
    family: "approachable adj. 可接近的"
  },
  appropriate: {
    formation: "ap-（向）+ propri（自己的）+ -ate（形容词后缀）",
    family: "appropriately adv. 适当地"
  },
  approve: {
    formation: "ap-（向）+ prove（证明）",
    family: "approval n. 批准 · approving adj. 赞成的"
  },
  argue: {
    formation: "源自拉丁语 arguere（阐明）",
    family: "argument n. 论点 · argumentative adj. 好争辩的"
  }
};
