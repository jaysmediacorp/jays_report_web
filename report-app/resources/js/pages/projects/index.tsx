import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { ProjectSummary } from '@/types/report';
import { Head, Link } from '@inertiajs/react';

/** 登入後首頁：列出這個帳號看得到的案子 */
export default function ProjectsPage({ projects }: { projects: ProjectSummary[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: '案子列表', href: route('dashboard') }]}>
            <Head title="案子列表" />
            <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {projects.length === 0 && <p className="text-muted-foreground">目前沒有可檢視的案子，請聯絡優化師開通權限。</p>}
                {projects.map((project) => (
                    <Link key={project.id} href={route('projects.overview', project.id)}>
                        <Card className="hover:border-primary transition-colors">
                            <CardHeader>
                                <CardTitle className="text-lg">{project.name}</CardTitle>
                            </CardHeader>
                        </Card>
                    </Link>
                ))}
            </div>
        </AppLayout>
    );
}
