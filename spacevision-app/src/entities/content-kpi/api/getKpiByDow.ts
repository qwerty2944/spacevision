import api from '@/shared/lib/axios';
import { KpiByDow } from '../model/types';

export async function getKpiByDow(): Promise<KpiByDow[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/kpi_by_dow', {
    params: { select: '*', order: 'content_id,dow' },
  });
  return data.map((row) => ({
    content_id: String(row.content_id),
    dow: Number(row.dow),
    impressions: Number(row.impressions),
    total_attention_sec: Number(row.total_attention_sec),
    attention_rate_pct: Number(row.attention_rate_pct),
    entrance_rate_pct: Number(row.entrance_rate_pct),
  }));
}
