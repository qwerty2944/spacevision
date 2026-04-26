'use client';

import { useMemo } from 'react';
import { useFilteredKpiByDow } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { DOW_LABELS, CHART_COLORS } from '@/shared/config/constants';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

export default function DowImpressionsChart() {
  const { data, isLoading } = useFilteredKpiByDow();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byDow = new Map<number, { impressions: number; attention_rate_pct: number; count: number }>();
    data.forEach((d) => {
      const cur = byDow.get(d.dow) ?? { impressions: 0, attention_rate_pct: 0, count: 0 };
      cur.impressions += d.impressions;
      cur.attention_rate_pct += d.attention_rate_pct;
      cur.count += 1;
      byDow.set(d.dow, cur);
    });
    return [1, 2, 3, 4, 5, 6, 7].map((dow) => {
      const d = byDow.get(dow);
      return {
        name: DOW_LABELS[dow],
        노출수: d?.impressions ?? 0,
        주목률: d ? +(d.attention_rate_pct / d.count).toFixed(2) : 0,
      };
    });
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="요일별 노출수 & 주목률">
      <p className="text-xs text-muted-foreground mb-3">
        금~일에 노출이 집중(52%), 일요일 주목률 최고. 주중 낮은 주목률은 콘텐츠 전략 조정 시사.
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="%" />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar yAxisId="left" dataKey="노출수" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
          <Line yAxisId="right" type="monotone" dataKey="주목률" stroke={CHART_COLORS[1]} strokeWidth={2} dot={{ r: 4 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  );
}
