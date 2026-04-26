'use client';

import { useState, useRef } from 'react';
import axios from 'axios';
import { parseCsvInChunks } from '../lib/csvParser';
import UploadProgress from './UploadProgress';

const EDGE_FN_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/ingest-csv`;

export default function CsvUploader() {
  const [status, setStatus] = useState<'idle' | 'parsing' | 'uploading' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, label: '' });
  const [message, setMessage] = useState('');
  const cpRef = useRef<HTMLInputElement>(null);
  const phRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File, table: string, label: string, isFinalFile: boolean) => {
    setProgress((p) => ({ ...p, label }));

    let totalInserted = 0;
    let totalSkipped = 0;

    await new Promise<void>((resolve, reject) => {
      parseCsvInChunks(
        file,
        async (chunk) => {
          setStatus('uploading');
          setProgress((p) => ({ ...p, current: chunk.chunkIndex + 1, total: chunk.totalChunks }));

          const res = await axios.post(EDGE_FN_URL, {
            table,
            rows: chunk.rows,
            is_final_chunk: chunk.isFinal && isFinalFile,
          });

          totalInserted += res.data.inserted ?? 0;
          totalSkipped += res.data.skipped ?? 0;
        },
        resolve,
        (err) => reject(new Error(err))
      );
    });

    return { inserted: totalInserted, skipped: totalSkipped };
  };

  const handleUpload = async () => {
    const cpFile = cpRef.current?.files?.[0];
    const phFile = phRef.current?.files?.[0];

    if (!cpFile && !phFile) return;

    setStatus('parsing');
    setProgress({ current: 0, total: 0, label: '' });
    setMessage('');

    try {
      let totalInserted = 0;
      let totalSkipped = 0;
      const hasSecondFile = !!phFile;

      if (cpFile) {
        const r = await uploadFile(cpFile, 'content_performance', 'Content Performance', !hasSecondFile);
        totalInserted += r.inserted;
        totalSkipped += r.skipped;
      }

      if (phFile) {
        const r = await uploadFile(phFile, 'player_history', 'Player History', true);
        totalInserted += r.inserted;
        totalSkipped += r.skipped;
      }

      setStatus('done');
      setMessage(
        `완료: ${totalInserted.toLocaleString()}행 삽입, ${totalSkipped.toLocaleString()}행 스킵, KPI 새로고침 완료`
      );
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const isProcessing = status === 'uploading' || status === 'parsing';

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Content Performance CSV
        </label>
        <input
          ref={cpRef}
          type="file"
          accept=".csv"
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          disabled={isProcessing}
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Player History CSV
        </label>
        <input
          ref={phRef}
          type="file"
          accept=".csv"
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          disabled={isProcessing}
        />
      </div>

      <button
        onClick={handleUpload}
        disabled={isProcessing}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isProcessing ? '처리 중...' : '업로드 시작'}
      </button>

      {progress.label && isProcessing && (
        <p className="text-xs text-gray-500 mt-2">현재: {progress.label}</p>
      )}

      <UploadProgress
        current={progress.current}
        total={progress.total}
        status={status}
        message={message}
      />
    </div>
  );
}
