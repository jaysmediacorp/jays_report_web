import { BarChart3, ClipboardList, Image, LayoutGrid, MonitorPlay, Notebook, Search, Sparkles, Users, Workflow } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface ReportTab {
    /** Laravel 路由名稱（routes/web.php 的 projects.xxx） */
    route: string;
    label: string;
    icon: LucideIcon;
}

/**
 * 報表分頁清單（順序照參考報表）。新增分頁：這裡加一列 + 後端路由 + pages/xxx/index.tsx。
 */
export const REPORT_TABS: ReportTab[] = [
    { route: 'projects.ga4', label: 'GA4 網站分析', icon: BarChart3 },
    { route: 'projects.overview', label: '整體概覽', icon: LayoutGrid },
    { route: 'projects.pmax', label: 'PMAX 分析', icon: Sparkles },
    { route: 'projects.keyword', label: '關鍵字分析', icon: Search },
    { route: 'projects.youtube', label: 'YouTube 分析', icon: MonitorPlay },
    { route: 'projects.gdn', label: 'GDN 分析', icon: Image },
    { route: 'projects.meta', label: 'META 分析', icon: Workflow },
    { route: 'projects.meta-leads', label: 'META 名單', icon: Users },
    { route: 'projects.lead-analysis', label: '名單聯繫轉換分析', icon: ClipboardList },
    { route: 'projects.notes', label: '優化建議與時事紀錄', icon: Notebook },
];
