import api from '@/shared/lib/axios';
import { KpiDowHourByContent } from '../model/types';

export async function getKpiDowHourByContent(): Promise<KpiDowHourByContent[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/kpi_dow_hour_by_content', {
    params: { select: '*', order: 'content_id,dow,hour' },
  });
  return data.map((row) => ({
    content_id: String(row.content_id),
    dow: Number(row.dow),
    hour: Number(row.hour),
    impressions: Number(row.impressions),
    total_attention_sec: Number(row.total_attention_sec),
    attention_rate_pct: Number(row.attention_rate_pct),
    entrance_rate_pct: Number(row.entrance_rate_pct),
  }));
}
