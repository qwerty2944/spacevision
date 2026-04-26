import Papa from 'papaparse';
import { CHUNK_SIZE } from '@/shared/config/constants';

export interface ChunkResult {
  rows: Record<string, unknown>[];
  chunkIndex: number;
  totalChunks: number;
  isFinal: boolean;
}

export function parseCsvInChunks(
  file: File,
  onChunk: (chunk: ChunkResult) => Promise<void>,
  onComplete: () => void,
  onError: (error: string) => void
): void {
  const allRows: Record<string, unknown>[] = [];

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: async (results) => {
      const rows = results.data as Record<string, unknown>[];
      const totalChunks = Math.ceil(rows.length / CHUNK_SIZE);

      for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
        const chunkIndex = Math.floor(i / CHUNK_SIZE);
        const chunk = rows.slice(i, i + CHUNK_SIZE);
        const isFinal = chunkIndex === totalChunks - 1;

        await onChunk({
          rows: chunk,
          chunkIndex,
          totalChunks,
          isFinal,
        });
      }

      onComplete();
    },
    error: (err) => {
      onError(err.message);
    },
  });
}
