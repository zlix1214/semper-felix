import type { ListItem, Post, RichText } from "./types";

// Shown only while Notion isn't configured. Replace by connecting Notion.

const t = (text: string, extra: Partial<RichText> = {}): RichText => ({ text, ...extra });

const li = (...text: RichText[]): ListItem => ({ text, children: [] });

export const samplePosts: Post[] = [
  {
    id: "sample-ios-bottom",
    slug: "ios-bottom-clipping",
    title: "iOS 加到主畫面後，底部為什麼被切掉",
    date: "2026-11-30",
    tags: ["note", "life-log"],
    blocks: [
      {
        type: "paragraph",
        text: [
          t("把網頁加到主畫面之後，畫面最下面總是少了一截。一開始以為是安全區域沒設好，後來才發現問題出在 "),
          t("html", { code: true }),
          t(" 上的 overflow。"),
        ],
      },
      { type: "heading", level: 2, text: [t("遇到的狀況")] },
      {
        type: "bulleted",
        items: [
          li(t("在 Safari 裡看一切正常")),
          li(t("加到主畫面、用 standalone 模式打開後，底部的按鈕被切掉一半")),
          li(t("加了 "), t("env(safe-area-inset-bottom)", { code: true }), t(" 也沒用")),
        ],
      },
      {
        type: "quote",
        children: [],
        text: [t("問 AI 的時候，它一直叫我加 padding，但真正的原因是捲動容器放錯地方。")],
      },
      { type: "heading", level: 2, text: [t("最後的解法")] },
      {
        type: "code",
        language: "css",
        code: "html {\n  /* 不要在 html 上設 overflow */\n}\n\n#root {\n  position: fixed;\n  inset: 0;\n  overflow-y: auto;\n}",
      },
      {
        type: "paragraph",
        text: [t("我學到的一句話："), t("捲動要發生在哪個元素上，要自己決定，不要讓瀏覽器猜。", { mark: true })],
      },
    ],
  },
  {
    id: "sample-november",
    slug: "november-start-writing",
    title: "十一月：開始寫東西",
    date: "2026-11-18",
    tags: ["life"],
    blocks: [
      {
        type: "paragraph",
        text: [t("一直覺得要等到「夠厲害」才能寫技術文章。後來想通了，寫下來不是為了證明什麼，是為了讓自己記得。")],
      },
      {
        type: "paragraph",
        text: [t("所以這裡會有很短的筆記，也會有很長的碎念。"), t("苦しみも、喜びも。", { mark: true })],
      },
    ],
  },
  {
    id: "sample-eclipse",
    slug: "eclipse-glow",
    title: "做一個日蝕光暈",
    date: "2026-11-02",
    tags: ["life-log"],
    blocks: [
      {
        type: "paragraph",
        text: [t("life-log 的首頁想要一個像日蝕一樣的光。這篇記錄做的過程和放棄掉的幾個版本。")],
      },
      { type: "divider" },
      {
        type: "numbered",
        items: [li(t("先用一個模糊的圓試試看")), li(t("太亮，改成只有邊緣發光")), li(t("最後把光放到主視覺的下面"))],
      },
    ],
  },
  {
    id: "sample-sticky",
    slug: "position-sticky",
    title: "終於搞懂 position: sticky",
    date: "2026-10-21",
    tags: ["note"],
    blocks: [
      {
        type: "callout",
        children: [],
        text: [
          t("sticky 只會在它的", {}),
          t("父元素", { bold: true }),
          t("範圍內黏住。父元素一捲走，它也跟著走。"),
        ],
      },
      {
        type: "paragraph",
        text: [t("所以導覽列黏不住的時候，先去看它的父元素有多高。")],
      },
    ],
  },
  {
    id: "sample-why-log",
    slug: "why-i-log-every-day",
    title: "為什麼我開始記錄每一天",
    date: "2025-12-24",
    tags: ["life"],
    blocks: [
      {
        type: "paragraph",
        text: [t("年底回頭看，發現自己記得的事情好少。於是決定做一個小工具，每天留下一點痕跡。")],
      },
    ],
  },
];
