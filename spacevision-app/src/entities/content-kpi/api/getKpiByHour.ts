import api from '@/shared/lib/axios';
import { KpiByHour } from '../model/types';

export async function getKpiByHour(): Promise<KpiByHour[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/kpi_by_hour', {
    params: { select: '*', order: 'content_id,hour' },
  });
  return data.map((row) => ({
    content_id: String(row.content_id),
    hour: Number(row.hour),
    impressions: Number(row.impressions),
    total_attention_sec: Number(row.total_attention_sec),
    attention_rate_pct: Number(row.attention_rate_pct),
    entrance_rate_pct: Number(row.entrance_rate_pct),
  }));
}
