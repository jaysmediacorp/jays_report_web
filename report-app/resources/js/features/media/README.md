# features/media — Google 媒體頁共用（PMAX、關鍵字、YouTube、GDN）

四個頁面版面幾乎一樣，所以只寫**一個元件 `MediaAnalysis`**，每頁傳一份**設定物件 `MediaConfig`**（`configs.tsx`）：
- `tiles`：上方大數字（哪些指標、什麼格式）
- `split`：上下兩格趨勢（例 轉換數 / CPA）
- `dimLabel` + `columns`：拆解維度（素材群組、字組、影片、受眾）與表格欄位
- `extra`：頁面特有區塊（例 關鍵字頁的搜尋字詞）

要改某頁顯示什麼 → 只改 `configs.tsx`；要加新的 Google 媒體頁 → 新增一份設定 + 一個 page。
