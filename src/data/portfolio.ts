import type { ComponentType } from "react";
import type { Variants } from "framer-motion";
import type { TFunction } from "i18next";
import { FiActivity, FiGlobe } from "react-icons/fi";
import {
  SiClaude,
  SiDocker,
  SiExpress,
  SiGithub,
  SiGithubactions,
  SiGitlab,
  SiGooglecloud,
  SiKubernetes,
  SiLinux,
  SiMongodb,
  SiMqtt,
  SiMysql,
  SiNodedotjs,
  SiOpenai,
  SiPostgresql,
  SiPytorch,
  SiReact,
  SiRedis,
  SiSqlite,
} from "react-icons/si";

export const EMAIL = "mendresvon@gmail.com";
export const HOME_TITLE = "Von Breznev A. Mendres · Computer Science & Software";

export interface Job {
  role: string;
  company: string;
  period: string;
  description: string[];
}

export interface Project {
  number: string;
  title: string;
  introduction: string;
  description: string;
  note?: string;
  imageUrl: string;
  techStack: string[];
  liveUrl?: string;
  repoUrl?: string;
  videoUrl?: string;
  blogUrl?: string;
}

export interface TimelineEntry {
  period: string;
  periodZh: string;
  title: string;
  titleZh: string;
  detail: string;
  detailZh: string;
}

export interface FeaturedPicture {
  src: string;
  alt: string;
  altZh: string;
}

export interface StackTool {
  name: string;
  tone: string;
  Icon?: ComponentType;
  markClass?: string;
}

export interface StackGroup {
  label: string;
  labelZh: string;
  tools: StackTool[];
}

export interface ResearchItem {
  year: string;
  title: string;
  description: string;
}

export const reveal: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: "easeOut" } },
};

export const pictureReveal: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.65, ease: "easeOut" } },
};

export const heroContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

export const heroItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

export const awards: TimelineEntry[] = [
  {
    period: "2026",
    periodZh: "2026",
    title: "1st Place · National English Social Solutions Contest",
    titleZh: "第一名 · 全國英語社會方案競賽",
    detail:
      "Proposed SafetyLink with Amber and Jerome, an autonomous one-button RF alert concept for seniors living alone in Taiwan.",
    detailZh:
      "與 Amber 和 Jerome 共同提出 SafetyLink，一套為臺灣獨居長者設計的自主式單鍵 RF 求助警報概念。",
  },
  {
    period: "2023 to now",
    periodZh: "2023 至今",
    title: "Academic Elite Award · STUST",
    titleZh: "學業菁英獎 · 南臺科技大學",
    detail: "Recognized for academic performance while completing a Computer Science degree in Mandarin.",
    detailZh: "在以中文修讀資訊工程學位期間，因學業表現優異而獲獎。",
  },
  {
    period: "USJ-R",
    periodZh: "USJ-R",
    title: "Valedictorian",
    titleZh: "畢業生代表",
    detail: "Graduated as valedictorian of my class at the University of San Jose–Recoletos.",
    detailZh: "以班級第一名身分畢業於聖荷西－雷科萊多大學（University of San Jose–Recoletos）。",
  },
];

export const leadership: TimelineEntry[] = [
  {
    period: "2026 to now",
    periodZh: "2026 至今",
    title: "Deputy Secretary-General · Tainan Youth Center",
    titleZh: "臺南青年中心副總幹事",
    detail: "Helping organize youth programs and community initiatives in Tainan.",
    detailZh: "協助籌辦臺南的青年活動與社區計畫。",
  },
  {
    period: "2016 to 2020",
    periodZh: "2016 至 2020",
    title: "S2 General Scribe · USJ-R Senior Scouts",
    titleZh: "USJ-R Senior Scouts S2 總紀錄員",
    detail: "Served as General Scribe in the USJ-R Senior Scouts, focused on service, discipline, and community.",
    detailZh: "在 USJ-R Senior Scouts 擔任總紀錄員，專注於服務、紀律與社群參與。",
  },
  {
    period: "2023 to now",
    periodZh: "2023 至今",
    title: "Acolyte, Lector & Psalmist · Sacred Heart Church",
    titleZh: "聖心堂輔祭、讀經員與領唱員",
    detail: "Contributing to the life of the local Catholic community in Tainan.",
    detailZh: "參與並服務臺南在地天主教社群的教會生活。",
  },
];

export const featuredPictures: FeaturedPicture[] = [
  {
    src: "/images/featured/von-and-zoe.jpg",
    alt: "Von with his baby sister Zoe",
    altZh: "Von 與妹妹 Zoe 的合照",
  },
  {
    src: "/images/featured/fr-jean.jpg",
    alt: "A large community group photo in a church",
    altZh: "教堂內的大型團體合照",
  },
  {
    src: "/images/featured/more-safetylink.jpg",
    alt: "Three people holding SafetyLink certificates",
    altZh: "三人手持 SafetyLink 證書",
  },
  {
    src: "/images/featured/despedida.jpg",
    alt: "A group gathered outside a restaurant in Tainan",
    altZh: "一群人在臺南餐廳外的合照",
  },
  {
    src: "/images/featured/family.jpg",
    alt: "A family selfie",
    altZh: "家庭自拍照",
  },
];

export const stackGroups: StackGroup[] = [
  {
    label: "AI STACK / AGENTIC ENGINEERING",
    labelZh: "AI 技術堆疊 / Agentic Engineering",
    tools: [
      { name: "Hermes", markClass: "hermes-mark", tone: "hermes" },
      { name: "Codex", Icon: SiOpenai, tone: "codex" },
      { name: "Claude Code", Icon: SiClaude, tone: "claude" },
      { name: "Google Antigravity", markClass: "antigravity-mark", tone: "antigravity" },
      { name: "Herdr", markClass: "herdr-mark", tone: "herder" },
    ],
  },
  {
    label: "PRODUCT & FULL-STACK",
    labelZh: "產品與全端開發",
    tools: [
      { name: "MongoDB", Icon: SiMongodb, tone: "mongodb" },
      { name: "Express", Icon: SiExpress, tone: "express" },
      { name: "React", Icon: SiReact, tone: "react" },
      { name: "Node.js", Icon: SiNodedotjs, tone: "node" },
      { name: "REST APIs", Icon: FiGlobe, tone: "rest" },
    ],
  },
  {
    label: "CLOUD & DELIVERY",
    labelZh: "雲端與軟體交付",
    tools: [
      { name: "Docker", Icon: SiDocker, tone: "docker" },
      { name: "Kubernetes", Icon: SiKubernetes, tone: "kubernetes" },
      { name: "Google Cloud", Icon: SiGooglecloud, tone: "google-cloud" },
      { name: "GitHub Actions", Icon: SiGithubactions, tone: "actions" },
      { name: "GitHub", Icon: SiGithub, tone: "github" },
      { name: "GitLab", Icon: SiGitlab, tone: "gitlab" },
      { name: "Linux", Icon: SiLinux, tone: "linux" },
    ],
  },
  {
    label: "DATABASE, MESSAGING, & OTHER TOOLS",
    labelZh: "資料庫、訊息傳遞與其他工具",
    tools: [
      { name: "MongoDB", Icon: SiMongodb, tone: "mongodb" },
      { name: "PostgreSQL", Icon: SiPostgresql, tone: "postgresql" },
      { name: "SQLite", Icon: SiSqlite, tone: "sqlite" },
      { name: "MySQL", Icon: SiMysql, tone: "mysql" },
      { name: "Redis", Icon: SiRedis, tone: "redis" },
      { name: "MQTT", Icon: SiMqtt, tone: "mqtt" },
      { name: "PyTorch", Icon: SiPytorch, tone: "pytorch" },
      { name: "FastAI", Icon: FiActivity, tone: "fastai" },
    ],
  },
];

export function getResearchItems(isZh: boolean): ResearchItem[] {
  if (isZh) {
    return [
      {
        year: "2026",
        title: "因果神經元消融 · 多模態模型",
        description: "測量針對性移除神經元如何改變多模態模型的預測，並揭示其內部的因果結構。",
      },
      {
        year: "2026",
        title: "神經元－特徵映射",
        description: "將模型學得的特徵對應至個別神經元與神經元群組，讓內部表徵更容易檢視。",
      },
    ];
  }

  return [
    {
      year: "2026",
      title: "Causal neuron ablation · Multimodal model",
      description:
        "Measuring how targeted neuron removal changes predictions in a multimodal model and reveals its internal causal structure.",
    },
    {
      year: "2026",
      title: "Neuron-to-feature mapping",
      description:
        "Mapping learned features to individual neurons and neuron groups to make internal representations easier to inspect.",
    },
  ];
}

export function getProjectData(t: TFunction): Project[] {
  return [
    {
      number: "01",
      title: t("projects.filmfolio.title"),
      introduction: t("projects.filmfolio.introduction"),
      description: t("projects.filmfolio.description"),
      note: t("projects.filmfolio.note"),
      imageUrl: "/filmfolio-ss.jpeg",
      techStack: ["MERN", "Redis", "Docker", "GCP Cloud Run", "CI/CD"],
      liveUrl: "https://filmfolio-mu.vercel.app/",
      repoUrl: "https://github.com/mendresvon/FilmFolio",
      videoUrl: "https://youtu.be/T5hhrOQvQP8",
    },
    {
      number: "02",
      title: t("projects.safetylink.title"),
      introduction: t("projects.safetylink.introduction"),
      description: t("projects.safetylink.description"),
      imageUrl: "/images/blog/safetylink-essc-win/award-ceremony.jpg",
      techStack: t("projects.safetylink.tags", { returnObjects: true }) as string[],
      blogUrl: "/blog/safetylink-essc-win",
    },
    {
      number: "03",
      title: t("projects.traffic_light.title"),
      introduction: t("projects.traffic_light.introduction"),
      description: t("projects.traffic_light.description"),
      imageUrl: "/traffic-light.jpeg",
      techStack: ["C++", "ESP32", "MQTT", "Android"],
      repoUrl:
        "https://github.com/mendresvon/Project-Portfolio/tree/main/Voice%20Controlled%20Traffic%20Control",
      videoUrl: "https://youtu.be/nRs0o199rpQ",
    },
  ];
}

const enCopy = {
  primaryNavigation: "Primary navigation",
  available: "Available for opportunities",
  socialLinks: "Social links",
  resume: "Resume",
  resumeUrl: "https://flowcv.com/resume/p9w1ulfwwo8r",
  name: "Von Breznev A. Mendres",
  altName: "馬盛中",
  altNameLang: "zh-TW",
  mailSubject: "Portfolio message from",
  mailVisitor: "a visitor",
  mailReplyTo: "Reply to:",
  projectImageAlt: "project screenshot",
  linkLive: "Live",
  linkCode: "Code",
  linkDemo: "Demo",
  linkBlog: "Blog",
  neuronSignalFlow: "NEURON SIGNAL FLOW",
  neuronDiagramAlt: "Animated generic neuron diagram",
  signalIn: "signal in",
  signalOut: "signal out",
  education: "EDUCATION",
  degree: "B.S. Computer Science and Information Engineering · 2027",
  departmentRank: "Department rank #1 / 132",
  externalCoursework: "EXTERNAL COURSEWORK",
  courseProvider: "Harvard University (online coursework)",
  certifications: "CERTIFICATIONS",
  courseComputerScience: "Computer Science",
  courseUnderstandingTechnology: "Understanding Technology",
  courseProgrammingPython: "Programming with Python",
  contactName: "Name",
  contactEmail: "Email",
  contactMessage: "Message",
  sending: "Sending…",
  error: "Something went wrong",
  enterHint: "or ⌘/Ctrl + ↵ to send",
  copied: "Copied",
  introRole: "Computer Science · Software · AI Research",
  introLead:
    "Hey, I'm Von. A computer science student from the Philippines 🇵🇭, currently studying in Taiwan 🇹🇼.",
  intro:
    "I came to Taiwan without speaking the language. Today, I take all my classes in Mandarin and rank #1 in an all-Mandarin CS program.",
  emailHint: "Press C to copy my email",
  personalBlog: "Personal Blog",
  workTitle: "Featured Work",
  picturesTitle: "Featured Pictures",
  picturesCaption: "Snapshots of Memories",
  favoriteProjects: "Favorite Projects",
  favoriteProjectsIntro:
    "A few of the projects I have been most invested in, from cloud systems to embedded hardware.",
  moreWorkPrefix: "I build software projects, cloud systems, and AI applications. Visit my",
  moreWorkSuffix: "to see more.",
  aiResearch: "AI Research",
  researchIntro:
    "Mechanistic interpretability answers a central question about modern AI: how does a neural network turn an input into an output? By tracing features, circuits, and causal pathways inside a model, it seeks to explain not only what a model does, but why it does it.",
  researchContext:
    "I worked with a professor and a graduate student from NCKU, a top-200 global university, on a research paper submitted to NeurIPS, which is currently under review. I was in charge of the experiments below.",
  experienceTitle: "Work Experience",
  experienceIntro:
    "Alongside AI research, a top-performing academic record, and community responsibilities, I work part-time to fully fund my studies and support myself.",
  qualifications: "Education & Certifications",
  qualificationsIntro:
    "Alongside my coursework, I actively pursue learning beyond school through independent study, certifications, and hands-on projects.",
  stack: "Stack",
  stackIntro: "Tools and technologies I use across research, software development, and daily work.",
  awards: "Awards",
  leadership: "Leadership & Service",
  writing: "Blog",
  viewAllWriting: "View all posts",
  contact: "Contact",
  contactIntro: "You can contact me using the form or via the links below.",
  send: "Send message",
  sent: "Message sent. Thanks for reaching out.",
  mailOpened: "Opened your email app. Send it from there.",
};

export type PortfolioCopy = typeof enCopy;

const zhCopy: PortfolioCopy = {
  primaryNavigation: "主要導覽",
  available: "目前開放工作機會",
  socialLinks: "社群連結",
  resume: "履歷",
  resumeUrl: "https://flowcv.com/resume/ssm0jmh53m3h",
  name: "馬盛中",
  altName: "Von Breznev A. Mendres",
  altNameLang: "en",
  mailSubject: "作品集留言，來自",
  mailVisitor: "訪客",
  mailReplyTo: "回覆信箱：",
  projectImageAlt: "專案畫面",
  linkLive: "線上版",
  linkCode: "程式碼",
  linkDemo: "示範影片",
  linkBlog: "文章",
  neuronSignalFlow: "神經元訊號流",
  neuronDiagramAlt: "動態神經元示意圖",
  signalIn: "訊號輸入",
  signalOut: "訊號輸出",
  education: "學歷",
  degree: "資訊工程學系學士 · 2027",
  departmentRank: "系排名 #1 / 132",
  externalCoursework: "校外課程",
  courseProvider: "哈佛大學（線上課程）",
  certifications: "專業認證",
  courseComputerScience: "電腦科學",
  courseUnderstandingTechnology: "科技理解",
  courseProgrammingPython: "Python 程式設計",
  contactName: "姓名",
  contactEmail: "電子郵件",
  contactMessage: "訊息",
  sending: "傳送中…",
  error: "發生錯誤",
  enterHint: "或按下 ⌘/Ctrl + ↵ 傳送",
  copied: "已複製",
  introRole: "資訊工程 · 軟體 · AI 研究",
  introLead: "嗨，我是 Von，一名來自菲律賓、目前在臺灣求學的資訊工程學生。",
  intro:
    "我來到臺灣時完全不會說中文。現在，我所有課程都以中文授課，並在全中文授課的資訊工程系中排名第一。",
  emailHint: "按下 C 複製我的電子郵件",
  personalBlog: "個人部落格",
  workTitle: "精選作品",
  picturesTitle: "精選照片",
  picturesCaption: "回憶剪影",
  favoriteProjects: "喜愛的專案",
  favoriteProjectsIntro: "從雲端系統到嵌入式硬體，這些是我投入最多心力的幾個專案。",
  moreWorkPrefix: "我打造軟體專案、雲端系統與 AI 應用。歡迎造訪我的",
  moreWorkSuffix: "，查看更多作品。",
  aiResearch: "AI 研究",
  researchIntro:
    "機制可解釋性研究探討現代 AI 的核心問題：神經網路如何將輸入轉化為輸出？透過追蹤模型內部的特徵、迴路與因果路徑，研究者不僅試圖理解模型做了什麼，也希望解釋它為什麼這麼做。",
  researchContext:
    "我與來自國立成功大學（NCKU）的一位教授及一位研究生合作撰寫一篇投稿至 NeurIPS 的研究論文；NCKU 是全球排名前 200 名的大學，目前論文正在審查中。我負責以下實驗。",
  experienceTitle: "工作經歷",
  experienceIntro:
    "除了進行 AI 研究、維持優異的學業成績並承擔社群責任外，我也透過兼職工作全額負擔學業與生活開支。",
  qualifications: "學歷與專業認證",
  qualificationsIntro: "除了課堂學習，我也主動透過自學、認證與實作，持續尋找校外的學習機會。",
  stack: "技術堆疊",
  stackIntro: "我在研究、軟體開發與日常工作中使用的工具與技術。",
  awards: "獎項",
  leadership: "領導與服務",
  writing: "部落格",
  viewAllWriting: "查看所有文章",
  contact: "聯絡方式",
  contactIntro: "你可以使用表單，或透過下方連結聯絡我。",
  send: "傳送訊息",
  sent: "訊息已送出，謝謝你。",
  mailOpened: "已開啟你的郵件程式，請從那裡寄出。",
};

export function getPortfolioCopy(isZh: boolean): PortfolioCopy {
  return isZh ? zhCopy : enCopy;
}
