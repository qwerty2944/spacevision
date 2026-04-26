import { createReadStream } from 'fs';
import { parse } from 'csv-parse';

const EDGE_FN_URL = 'https://ppernrcoenhqbbtsgwmv.supabase.co/functions/v1/ingest-csv';
const CHUNK_SIZE = 5000;

async function sendChunk(table, rows, isFinal) {
  const res = await fetch(EDGE_FN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ table, rows, is_final_chunk: isFinal }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

async function loadCsv(filePath, table) {
  console.log(`\n=== Loading ${filePath} → ${table} ===`);

  const rows = [];
  let totalSent = 0;
  let totalInserted = 0;
  let totalSkipped = 0;
  let chunkIndex = 0;

  const records = [];

  await new Promise((resolve, reject) => {
    createReadStream(filePath)
      .pipe(parse({
        columns: true,
        skip_empty_lines: true,
        bom: true,
        relax_column_count: true,
      }))
      .on('data', (row) => records.push(row))
      .on('end', resolve)
      .on('error', reject);
  });

  console.log(`Parsed ${records.length} rows`);

  const totalChunks = Math.ceil(records.length / CHUNK_SIZE);

  for (let i = 0; i < records.length; i += CHUNK_SIZE) {
    const chunk = records.slice(i, i + CHUNK_SIZE);
    const isFinal = i + CHUNK_SIZE >= records.length;
    chunkIndex++;

    const result = await sendChunk(table, chunk, isFinal);
    totalSent += chunk.length;
    totalInserted += result.inserted || 0;
    totalSkipped += result.skipped || 0;

    console.log(
      `  Chunk ${chunkIndex}/${totalChunks}: sent=${chunk.length}, inserted=${result.inserted}, skipped=${result.skipped}${isFinal ? ', KPI refreshed' : ''}`
    );
  }

  console.log(`Done: total_sent=${totalSent}, inserted=${totalInserted}, skipped=${totalSkipped}`);
}

async function main() {
  await loadCsv('/Users/river/projects/spacevision/content_performance.csv', 'content_performance');
  await loadCsv('/Users/river/projects/spacevision/player_history.csv', 'player_history');
  console.log('\n=== All done ===');
}

main().catch(console.error);
