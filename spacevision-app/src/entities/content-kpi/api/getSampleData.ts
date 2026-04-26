import api from '@/shared/lib/axios';

export async function getSampleContentPerformance() {
  const { data } = await api.get('/raw_content_performance', {
    params: { select: '*', limit: 10, order: 'id.asc' },
  });
  return data;
}

export async function getSamplePlayerHistory() {
  const { data } = await api.get('/raw_player_history', {
    params: { select: '*', limit: 10, order: 'id.asc' },
  });
  return data;
}

export async function getContentKpiGraded() {
  const { data } = await api.get('/content_kpi_graded', {
    params: { select: '*', order: 'total_impressions.desc' },
  });
  return data;
}

export async function getDailyTrendSample() {
  const { data } = await api.get('/daily_trend', {
    params: { select: '*', order: 'play_date.asc', limit: 10 },
  });
  return data;
}

export async function getPlayerKpiAll() {
  const { data } = await api.get('/player_kpi', {
    params: { select: '*', order: 'play_starts.desc' },
  });
  return data;
}

export async function getPcaWeights() {
  const { data } = await api.get('/pca_weights', {
    params: { select: '*' },
  });
  return data;
}
