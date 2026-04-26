import DashboardWidget from '@/widgets/dashboard/DashboardWidget';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">SpaceVision AI</h1>
            <p className="text-sm text-muted-foreground">광고 콘텐츠 성과 대시보드</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/db-status"
              className="text-sm border border-border text-foreground px-4 py-2 rounded-lg hover:bg-muted transition-colors"
            >
              DB 현황
            </Link>
            <Link
              href="/schema"
              className="text-sm border border-border text-foreground px-4 py-2 rounded-lg hover:bg-muted transition-colors"
            >
              DB 해설
            </Link>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DashboardWidget />
      </main>
    </div>
  );
}
