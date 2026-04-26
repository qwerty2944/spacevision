import SchemaExplainer from '@/features/explaining-schema/ui/SchemaExplainer';
import Link from 'next/link';

export default function SchemaPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">SpaceVision AI</h1>
            <p className="text-sm text-gray-500">DB 스키마 & 데이터 해설</p>
          </div>
          <Link
            href="/dashboard"
            className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            대시보드
          </Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SchemaExplainer />
      </main>
    </div>
  );
}
