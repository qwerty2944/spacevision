import CsvUploader from '@/features/uploading-data/ui/CsvUploader';
import Card from '@/shared/ui/Card';
import Link from 'next/link';

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">SpaceVision AI</h1>
            <p className="text-sm text-gray-500">CSV 데이터 업로드</p>
          </div>
          <Link
            href="/dashboard"
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            대시보드로 이동
          </Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Card title="CSV 파일 업로드">
          <p className="text-sm text-gray-500 mb-6">
            content_performance.csv 또는 player_history.csv 파일을 선택하여 업로드하세요.
            파일은 5,000행 단위로 청크 분할되어 서버에 전송됩니다.
            마지막 청크 전송 후 KPI 뷰가 자동으로 새로고침됩니다.
          </p>
          <CsvUploader />
        </Card>
      </main>
    </div>
  );
}
