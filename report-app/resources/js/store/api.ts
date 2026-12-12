import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/** 讀 Laravel 放在 cookie 的 CSRF token（POST 時要帶） */
function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

/**
 * 所有 /api/v1 呼叫的共用設定（RTK Query，自帶快取：同樣參數不會重複打 API）。
 * 各功能在自己的資料夾用 api.injectEndpoints() 加端點，例 features/overview/overview-api.ts。
 */
export const api = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: '/api/v1',
        credentials: 'same-origin',
        prepareHeaders: (headers) => {
            headers.set('Accept', 'application/json');
            headers.set('X-XSRF-TOKEN', xsrfToken());
            return headers;
        },
    }),
    tagTypes: ['Report'],
    endpoints: () => ({}),
});
