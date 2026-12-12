import { api } from '@/store/api';

interface SyncArgs {
    projectId: number;
    from: string;
    to: string;
}

/** 每頁共用的 API：「強制更新」= POST /api/v1/projects/{id}/sync（只有優化師/管理員可以） */
export const reportApi = api.injectEndpoints({
    endpoints: (build) => ({
        syncProject: build.mutation<Record<string, number>, SyncArgs>({
            query: ({ projectId, from, to }) => ({ url: `projects/${projectId}/sync`, method: 'POST', params: { from, to } }),
            invalidatesTags: ['Report'],
        }),
    }),
});

export const { useSyncProjectMutation } = reportApi;
