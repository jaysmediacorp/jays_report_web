# store — Redux

**放什麼**
- `index.ts`：建立 store
- `filters-slice.ts`：**全站共用的篩選條件**（案子、起訖日、時間單位）
- `api.ts`：RTK Query 共用設定（`/api/v1`、帶 cookie 和 CSRF），各功能用 `injectEndpoints` 加端點
- `hooks.ts`：有型別的 `useAppDispatch`、`useAppSelector`（元件一律用這兩個）

**不放什麼**：只有一個元件用的狀態（例如下拉選單開關）→ 用 `useState`。不要把每件事都塞進 Redux。
