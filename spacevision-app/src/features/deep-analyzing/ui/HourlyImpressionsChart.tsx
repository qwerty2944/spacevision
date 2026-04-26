'use client';

import { useMemo } from 'react';
import { useFilteredKpiByHour } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { CHART_COLORS } from '@/shared/config/constants';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

export default function HourlyImpressionsChart() {
  const { data, isLoading } = useFilteredKpiByHour();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byHour = new Map<number, { impressions: number; attention_rate_pct: number; count: number }>();
    data.forEach((d) => {
      const cur = byHour.get(d.hour) ?? { impressions: 0, attention_rate_pct: 0, count: 0 };
      cur.impressions += d.impressions;
      cur.attention_rate_pct += d.attention_rate_pct;
      cur.count += 1;
      byHour.set(d.hour, cur);
    });
    return Array.from({ length: 24 }, (_, h) => {
      const d = byHour.get(h);
      return {
        name: `${h}시`,
        노출수: d?.impressions ?? 0,
        주목률: d ? +(d.attention_rate_pct / d.count).toFixed(2) : 0,
      };
    });
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="시간대별 노출수 & 주목률 (KST)">
      <p className="text-xs text-muted-foreground mb-3">
        점심(11~13시)·저녁(18~20시) 이중 피크 패턴. 피크 시간 주목률이 비피크 대비 유의미하게 높음.
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={1} />
          <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="%" />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar yAxisId="left" dataKey="노출수" fill={CHART_COLORS[4]} radius={[3, 3, 0, 0]} />
          <Line yAxisId="right" type="monotone" dataKey="주목률" stroke={CHART_COLORS[1]} strokeWidth={2} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  );
}
