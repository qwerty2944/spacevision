export interface ContentKpi {
  content_id: string;
  title: string | null;
  content_group: string | null;
  total_impressions: number;
  total_attention_sec: number;
  attention_rate_pct: number;
  entrance_rate_pct: number;
  avg_attention_sec: number;
  male_count: number;
  female_count: number;
  age_17_under: number;
  age_18_29: number;
  age_30_39: number;
  age_40_49: number;
  age_50_59: number;
  age_60_plus: number;
  pca_score: number;
  pca_score_normalized: number | null;
  performance_grade: string;
  is_outlier: boolean;
}

export interface DailyTrend {
  content_id: string;
  title: string | null;
  play_date: string;
  impressions: number;
  total_attention_sec: number;
  attention_rate_pct: number;
  entrance_rate_pct: number;
}

export interface PlayerKpi {
  content_id: string;
  content_title: string | null;
  play_starts: number;
  play_ends: number;
  total_duration_sec: number;
  avg_duration_sec: number;
}

export interface KpiByDow {
  content_id: string;
  dow: number; // ISODOW: 1=월 ~ 7=일
  impressions: number;
  total_attention_sec: number;
  attention_rate_pct: number;
  entrance_rate_pct: number;
}

export interface KpiByHour {
  content_id: string;
  hour: number; // 0~23 KST
  impressions: number;
  total_attention_sec: number;
  attention_rate_pct: number;
  entrance_rate_pct: number;
}

export interface KpiByAge {
  content_id: string;
  age_group: string; // '17-','18-29','30-39','40-49','50-59','60+','unknown'
  impressions: number;
  total_attention_sec: number;
  attention_rate_pct: number;
  entrance_rate_pct: number;
}

export interface KpiDowHour {
  dow: number;
  hour: number;
  impressions: number;
  attention_rate_pct: number;
  entrance_rate_pct: number;
}

export interface KpiDowHourByContent {
  content_id: string;
  dow: number;
  hour: number;
  impressions: number;
  total_attention_sec: number;
  attention_rate_pct: number;
  entrance_rate_pct: number;
}
