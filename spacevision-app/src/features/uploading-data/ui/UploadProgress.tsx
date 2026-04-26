'use client';

interface UploadProgressProps {
  current: number;
  total: number;
  status: 'idle' | 'parsing' | 'uploading' | 'done' | 'error';
  message?: string;
}

export default function UploadProgress({ current, total, status, message }: UploadProgressProps) {
  if (status === 'idle') return null;

  const pct = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="mt-4">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">
          {status === 'parsing' && 'CSV 파싱 중...'}
          {status === 'uploading' && `업로드 중 (${current}/${total} 청크)`}
          {status === 'done' && '업로드 완료!'}
          {status === 'error' && '오류 발생'}
        </span>
        {status === 'uploading' && <span className="text-gray-500">{pct}%</span>}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${
            status === 'error' ? 'bg-red-500' : status === 'done' ? 'bg-green-500' : 'bg-blue-600'
          }`}
          style={{ width: `${status === 'done' ? 100 : pct}%` }}
        />
      </div>
      {message && (
        <p className={`text-xs mt-1 ${status === 'error' ? 'text-red-600' : 'text-gray-500'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
