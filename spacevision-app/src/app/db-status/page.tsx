import DbStatusWidget from '@/features/viewing-db-status/ui/DbStatusWidget';
import Link from 'next/link';

export default function DbStatusPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">SpaceVision AI</h1>
            <p className="text-sm text-muted-foreground">DB 적재 현황</p>
          </div>
          <Link
            href="/dashboard"
            className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            대시보드
          </Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DbStatusWidget />
      </main>
    </div>
  );
}
