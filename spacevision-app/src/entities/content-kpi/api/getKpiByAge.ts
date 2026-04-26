import api from '@/shared/lib/axios';
import { KpiByAge } from '../model/types';

export async function getKpiByAge(): Promise<KpiByAge[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/kpi_by_age', {
    params: { select: '*', order: 'content_id,age_group' },
  });
  return data.map((row) => ({
    content_id: String(row.content_id),
    age_group: String(row.age_group),
    impressions: Number(row.impressions),
    total_attention_sec: Number(row.total_attention_sec),
    attention_rate_pct: Number(row.attention_rate_pct),
    entrance_rate_pct: Number(row.entrance_rate_pct),
  }));
}
