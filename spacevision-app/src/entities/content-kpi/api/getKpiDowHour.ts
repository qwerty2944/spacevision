import api from '@/shared/lib/axios';
import { KpiDowHour } from '../model/types';

export async function getKpiDowHour(): Promise<KpiDowHour[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/kpi_dow_hour', {
    params: { select: '*', order: 'dow,hour' },
  });
  return data.map((row) => ({
    dow: Number(row.dow),
    hour: Number(row.hour),
    impressions: Number(row.impressions),
    attention_rate_pct: Number(row.attention_rate_pct),
    entrance_rate_pct: Number(row.entrance_rate_pct),
  }));
}
