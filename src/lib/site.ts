// Personal details shown across the site. Edit freely.
export const site = {
  name: "SEMPER FELIX",
  description: "鄭祥佑 Felix 的個人空間：筆記、生活，還有做的東西。",
  intro: "writes notes, builds small things, keeps a log of days.",
  tagline: "苦しみも、喜びも。",
  copyright: "© 2026 鄭祥佑 Felix Zheng",

  // Entries with an empty href are hidden.
  socials: [
    { label: "email", href: "mailto:rraefelix@gmail.com" },
    { label: "github", href: "https://github.com/zlix1214" },
    {
      label: "linkedin",
      href: "https://www.linkedin.com/in/%E7%A5%A5%E4%BD%91-%E9%84%AD-430778225/",
    },
    { label: "instagram", href: "" },
    { label: "threads", href: "" },
  ],

  about: {
    name: "鄭祥佑",
    englishName: "FELIX ZHENG",
    // Put a photo in /public and set its path, e.g. "/me.jpg".
    photo: "/me.webp" as string | null,
    photoCaption: "",

    // The name card on the home page triangle.
    short: "我是鄭祥佑，英文名字是 Felix。在台北當軟體工程師。",
    facts: ["2001", "台北", "軟體工程師"],

    // ---- Everything below is the full /about page. Draft copy: rewrite in your own words. ----

    intro: [
      "你好，我是鄭祥佑，英文名字是 Felix。2001 年出生，淡江大學資訊管理學系畢業，現在住在台北，在萬鼎工程當軟體工程師。",
      "白天寫公司的系統，晚上寫自己想要的小東西。",
    ],

    tools: ["TypeScript", "React", "C#", "SQL Server"],

    // The loud green page. Lines are broken by hand; phones get shorter ones.
    quote: {
      wide: ["I WRITE IT DOWN", "OR I FORGET IT."],
      narrow: ["I WRITE", "IT DOWN", "OR I", "FORGET IT."],
      small: "寫下來，不然我會忘記。",
    },

    // `body` can be left empty.
    timeline: [
      { year: "2001", title: "出生", english: "Hello, world.", detail: "", body: "" },
      {
        year: "2025",
        title: "安聯人壽保險股份有限公司",
        english: "Allianz Taiwan Life Insurance Co., Ltd.",
        detail: "MIS 工程師助理（實習）· 2025.03 — 2025.09",
        body: "同事的 Citrix、O365、SFTP 出狀況時，遠端連過去一起解決。也在這裡學會看 log，從一堆紀錄裡找出連線為什麼斷掉。",
      },
      {
        year: "2026",
        title: "訊光科技系統股份有限公司",
        english: "Infolight System Co., Ltd.",
        detail: "軟體工程師 · 2026.03",
        body: "用 C# 和 EEPCore 做企業系統：設計資料表、維護預存程序、寫簽核流程，也調整 jQuery 和 Bootstrap 做的介面。",
      },
      {
        year: "2026",
        title: "萬鼎工程服務股份有限公司",
        english: "CTCI Resources Engineering Inc.",
        detail: "系統工程師 · 2026.06 — 現在",
        body: "開發工程領域用的軟體，範圍大致有三塊：公司內部系統、BIM 工具，以及客戶委託的專案。做過的東西包括專案管理系統（PMIS）。",
      },
    ],

    // The page's ending, in Felix's own words. The last line is set larger.
    closing: {
      paragraphs: [
        "痛苦，並快樂著。",
        "我覺得成長就是這樣。會遇到很多挫折和困難，我不想騙自己那個過程很輕鬆，它甚至是痛苦的。",
        "但我知道自己在對的方向前進，也會好好看看我所擁有的人事物，那我便是快樂的。",
      ],
      last: "痛苦依然在，快樂也在。我的人生就是這樣，穩穩地前進。",
      name: "Semper Felix 是拉丁文的「永遠幸福」。Felix 是我的名字，也有「幸運」的意思。",
    },
  },
};

export type NavKey = "about" | "writing" | "work";

// Labels match the three edges of the home triangle. URLs stay as they are.
export const nav: { key: NavKey; href: string; label: string }[] = [
  { key: "about", href: "/about", label: "about" },
  { key: "writing", href: "/writing", label: "write" },
  { key: "work", href: "/work", label: "work" },
];
