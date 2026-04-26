import api from '@/shared/lib/axios';
import { ContentKpi } from '../model/types';

export async function getContentKpis(): Promise<ContentKpi[]> {
  const { data } = await api.get<Record<string, unknown>[]>('/content_kpi_graded', {
    params: { select: '*', order: 'total_impressions.desc' },
  });
  return data.map((row) => ({
    content_id: String(row.content_id),
    title: row.title as string | null,
    content_group: row.content_group as string | null,
    total_impressions: Number(row.total_impressions),
    total_attention_sec: Number(row.total_attention_sec),
    attention_rate_pct: Number(row.attention_rate_pct),
    entrance_rate_pct: Number(row.entrance_rate_pct),
    avg_attention_sec: Number(row.avg_attention_sec),
    male_count: Number(row.male_count),
    female_count: Number(row.female_count),
    age_17_under: Number(row.age_17_under),
    age_18_29: Number(row.age_18_29),
    age_30_39: Number(row.age_30_39),
    age_40_49: Number(row.age_40_49),
    age_50_59: Number(row.age_50_59),
    age_60_plus: Number(row.age_60_plus),
    pca_score: Number(row.pca_score),
    pca_score_normalized: row.pca_score_normalized != null ? Number(row.pca_score_normalized) : null,
    performance_grade: String(row.performance_grade),
    is_outlier: Boolean(row.is_outlier),
  }));
}
