# SEMPER FELIX

![首頁：小怪獸坐在 SEMPER FELIX 的 X 上](docs/cover.png)

鄭祥佑 Felix 的個人網站。放我的筆記、作品，還有我是誰。

> **苦しみも、喜びも。**
> 痛苦依然在，快樂也在。

*A personal site for notes, small projects and a bit of life. Written in Notion, set in League Gothic, guarded by a small green monster.*

## 這裡有什麼

- **三道門**：首頁是一個倒三角形，三條邊是 ABOUT、WRITE、WORK。點一條邊，三角形會轉過去指著內容
- **在 Notion 寫，在這裡讀**：文章和作品都從 Notion 來，勾一個框就發布，不用碰程式
- **會長大的圖形**：每篇文章都有自己的三角形圖案，由文章自動產生，寫得越長，長得越多
- **封面和封底**：網站從黑色的封面開始，在紙白色的封底結束。翻到最後，小怪獸會睡著

設計的想法和規則記在 [DESIGN.md](DESIGN.md)。

## 怎麼做的

| | |
|---|---|
| 框架 | Next.js 16（App Router、Cache Components）、React 19、TypeScript |
| 樣式 | Tailwind CSS 4 |
| 內容 | Notion API，沒有資料庫，也沒有另外的後台 |
| 字體 | League Gothic、Noto Serif TC、JetBrains Mono |

圖形、小怪獸和動畫都是 SVG 和 CSS，沒有用動畫或 3D 套件。

這個網站是我和 AI（Claude）一起做的：方向、取捨和文字由我決定，程式大部分由 AI 撰寫。

## 在自己電腦上跑

需要 Node.js 20.9 以上。

```bash
npm install
npm run dev
```

打開 http://localhost:3000 。不用設定任何東西就能跑，沒接 Notion 時會顯示範例文章。

想接上自己的 Notion，照 [docs/notion.md](docs/notion.md) 做。

## 改內容

| 想改什麼 | 在哪裡 |
|---|---|
| 文章、作品 | Notion |
| 自我介紹、經歷、標語、社群連結 | `src/lib/site.ts` |
| 照片 | `public/`，再到 `src/lib/site.ts` 填路徑 |
| 小怪獸 | `src/components/Monster.tsx` |
| 顏色、字體、文章樣式 | `src/app/globals.css` |

## 環境變數

全部都是選填，範例在 [.env.example](.env.example)。

| 名稱 | 用途 |
|---|---|
| `NOTION_TOKEN` | Notion connection 的 token，只需要讀取權限 |
| `NOTION_DATABASE_ID` | 文章的資料庫 |
| `NOTION_WORK_DATABASE_ID` | 作品的資料庫 |
| `REFRESH_KEY` | 上線後「立刻更新」網址的鑰匙 |

## 使用

程式碼歡迎參考。照片、文章和小怪獸是我的，請不要直接拿去用。
