import api from '@/shared/lib/axios';
import { PlayerKpi } from '../model/types';

export async function getPlayerKpis(): Promise<PlayerKpi[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/player_kpi', {
    params: { select: '*', order: 'total_duration_sec.desc' },
  });
  return data.map((row) => ({
    content_id: String(row.content_id),
    content_title: row.content_title as string | null,
    play_starts: Number(row.play_starts),
    play_ends: Number(row.play_ends),
    total_duration_sec: Number(row.total_duration_sec),
    avg_duration_sec: Number(row.avg_duration_sec),
  }));
}
