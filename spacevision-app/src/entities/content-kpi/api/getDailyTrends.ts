import api from '@/shared/lib/axios';
import { DailyTrend } from '../model/types';

export async function getDailyTrends(): Promise<DailyTrend[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/daily_trend', {
    params: { select: '*', order: 'play_date.asc' },
  });
  return data.map((row) => ({
    content_id: String(row.content_id),
    title: row.title as string | null,
    play_date: String(row.play_date),
    impressions: Number(row.impressions),
    total_attention_sec: Number(row.total_attention_sec),
    attention_rate_pct: Number(row.attention_rate_pct),
    entrance_rate_pct: Number(row.entrance_rate_pct),
  }));
}
