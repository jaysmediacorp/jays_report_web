import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatValue } from '@/lib/format';
import { METRICS } from '@/lib/metrics';
import { cn } from '@/lib/utils';
import type { MetricKey, Metrics } from '@/types/report';

interface KpiCardProps {
    title: string;
    metrics: Partial<Metrics>;
    /** 大字顯示的主指標，例 'spend' */
    primary: MetricKey;
    /** 下方小字列出的指標，順序就是顯示順序 */
    details: MetricKey[];
    /** 深色強調（全渠道總覽那張） */
    highlight?: boolean;
}

/**
 * 指標卡片：參考報表的「名單廣告成效」「流量廣告成效」… 都是這一個元件，只是傳入的指標不同。
 * 例：<KpiCard title="名單廣告" metrics={card.metrics} primary="spend" details={['ctr', 'fb_leads', 'fb_cpl']} />
 */
export function KpiCard({ title, metrics, primary, details, highlight = false }: KpiCardProps) {
    const primaryDef = METRICS[primary];

    return (
        <Card className={cn('min-w-0 gap-0', highlight && 'bg-primary text-primary-foreground border-primary')}>
            <CardHeader className="p-4 pb-1">
                <CardTitle className={cn('text-sm font-medium', highlight ? 'opacity-80' : 'text-muted-foreground')}>{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold tabular-nums" data-testid="kpi-primary">
                    {formatValue(metrics[primary] ?? null, primaryDef.format)}
                </div>
                <dl className={cn('mt-3 space-y-1 border-t pt-3 text-sm', highlight && 'border-primary-foreground/20')}>
                    {details.map((key) => (
                        <div key={key} className="flex justify-between">
                            <dt className={highlight ? 'opacity-70' : 'text-muted-foreground'}>{METRICS[key].label}</dt>
                            <dd className="font-medium tabular-nums">{formatValue(metrics[key] ?? null, METRICS[key].format)}</dd>
                        </div>
                    ))}
                </dl>
            </CardContent>
        </Card>
    );
}
