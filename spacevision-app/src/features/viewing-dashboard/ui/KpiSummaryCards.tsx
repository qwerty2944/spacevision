'use client';

import { useFilteredContentKpis, useFilteredPlayerKpis } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { formatNumber, formatPercent, formatSeconds } from '@/shared/lib/formatters';

export default function KpiSummaryCards() {
  const { data: kpis, isLoading: kpiLoading } = useFilteredContentKpis();
  const { data: playerKpis, isLoading: playerLoading } = useFilteredPlayerKpis();

  if (kpiLoading || playerLoading) return <Spinner />;
  if (!kpis?.length) return <p className="text-muted-foreground">No data available</p>;

  // 아웃라이어 제외한 유효 콘텐츠만으로 평균 계산
  const valid = kpis.filter((k) => !k.is_outlier);
  const validCount = valid.length || 1;

  const totalImpressions = kpis.reduce((sum, k) => sum + k.total_impressions, 0);
  const avgAttentionRate = valid.reduce((sum, k) => sum + k.attention_rate_pct, 0) / validCount;
  const avgEntranceRate = valid.reduce((sum, k) => sum + k.entrance_rate_pct, 0) / validCount;
  const totalPlayDuration = playerKpis?.reduce((sum, p) => sum + p.total_duration_sec, 0) ?? 0;

  const cards = [
    { label: '총 노출 수', value: formatNumber(totalImpressions), sub: `${kpis.length}개 콘텐츠` },
    { label: '평균 주목률', value: formatPercent(avgAttentionRate), sub: `${validCount}개 유효 콘텐츠 기준` },
    { label: '평균 방문률', value: formatPercent(avgEntranceRate), sub: `${validCount}개 유효 콘텐츠 기준` },
    { label: '총 재생 시간', value: formatSeconds(totalPlayDuration), sub: `${formatNumber(playerKpis?.reduce((s, p) => s + p.play_starts, 0) ?? 0)} 재생` },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <Card key={c.label}>
          <p className="text-sm text-muted-foreground">{c.label}</p>
          <p className="text-2xl font-bold mt-1">{c.value}</p>
          <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
        </Card>
      ))}
    </div>
  );
}
