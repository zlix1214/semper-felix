# 接上 Notion

1. **建立資料庫**：在 Notion 開一個資料庫，欄位如下（中文或英文名稱都可以）：

   | 欄位 | 類型 | 說明 |
   |---|---|---|
   | 標題（任何名字） | 標題 | 文章標題 |
   | 狀態 / Status | 選項、狀態或勾選框 | 選「發布」（或勾選）才會出現在網站上 |
   | 發布日期 / Date | 日期 | |
   | 標籤 / Tags | 多選 | 例如 note、life、life-log |
   | 網址名稱 / Slug | 文字 | 例如 `ios-bottom-clipping`；不填就用頁面 id |

2. **建立 connection**：到 https://app.notion.com/developers/connections 點 New connection，驗證方式選 API token，權限只需要 Read content。建好後在 Configuration 分頁複製 token。
3. **把整個資料庫分享給 connection**：打開資料庫那一頁（不是單篇文章），右上角 `•••` → Connections → 加入剛剛的 connection。
4. **填設定檔**：複製 `.env.example` 成 `.env.local`，自己貼上：
   - `NOTION_TOKEN`：上面的 token
   - `NOTION_DATABASE_ID`：資料庫網址中 `?v=` **前面**那串 32 個字元（`v=` 後面的是檢視 ID，不能用）

   `.env.local` 不會被 git 提交。部署到 Vercel 時，在專案的 Environment Variables 填同樣的值。

## 作品也放 Notion

另開一個資料庫「網站作品」，分享給同一個 connection，再把它的 ID 填到 `NOTION_WORK_DATABASE_ID`。沒填的話，網站顯示 `src/lib/work.ts` 裡的範例。

| 欄位 | 類型 | 說明 |
|---|---|---|
| 名稱 | 標題 | 大標題字體只有英文，建議用英文 |
| 狀態 | 勾選框 | 勾選才會出現 |
| 網址名稱 | 文字 | 例如 `life-log`。文章加上同名的標籤，就會列在這個作品的 dev log |
| 一句介紹 | 文字 | |
| 年份 | 文字 | 例如 `2026 —` |
| 類型 | 文字或選項 | 例如 PWA |
| 技術 | 文字或多選 | |
| 連結 | 網址 | 可不填 |
| 截圖 | 檔案 | 用第一張，橫的直的都可以，會完整顯示；其他圖放在頁面內容裡。空著時改用 `src/lib/work.ts` 裡 `LOCAL_COVERS` 指定的圖 |

作品的故事寫在頁面裡，能用的格式跟文章一樣。越晚新增的排越前面。

## 文章多久更新

網站大約每 5 分鐘向 Notion 拿一次新內容（有人打開網站時才會觸發；時間在 `src/lib/posts.ts` 的 `CONTENT_LIFE`）。想立刻更新，就打開私人更新網址，它會清掉舊內容並帶你到文章列表：

- 自己電腦上：http://localhost:3000/refresh
- 上線後：`https://你的網址/refresh?key=你的鑰匙`，鑰匙是環境變數 `REFRESH_KEY`，自己取一串長的英數字。沒設定或鑰匙不對，這個網址會顯示 404

## Notion 裡哪些格式會顯示

段落、標題 1–3、項目清單、編號清單、待辦（顯示成清單）、引言、標註框、程式碼、圖片、分隔線、toggle、可折疊的標題、表格、多欄。清單、toggle、引言、標註框裡可以再放東西，幾層都可以。手機上多欄會變成上下排。

不會顯示：子頁面（刻意的，避免不小心公開私人內容）、資料庫、影片、檔案、書籤、嵌入、數學公式區塊、同步區塊。所有彩色文字都會變成螢光綠強調。

要支援新格式：在 `src/lib/types.ts` 加一種 Block，`src/lib/notion.ts` 的 `toBlocks` 負責讀，`src/components/Blocks.tsx` 負責畫。
