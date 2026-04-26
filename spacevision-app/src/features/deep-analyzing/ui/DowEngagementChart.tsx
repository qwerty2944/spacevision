'use client';

import { useMemo } from 'react';
import { useFilteredKpiByDow } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { DOW_LABELS, CHART_COLORS } from '@/shared/config/constants';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

export default function DowEngagementChart() {
  const { data, isLoading } = useFilteredKpiByDow();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byDow = new Map<number, { att: number; ent: number; count: number }>();
    data.forEach((d) => {
      const cur = byDow.get(d.dow) ?? { att: 0, ent: 0, count: 0 };
      cur.att += d.attention_rate_pct;
      cur.ent += d.entrance_rate_pct;
      cur.count += 1;
      byDow.set(d.dow, cur);
    });
    return [1, 2, 3, 4, 5, 6, 7].map((dow) => {
      const d = byDow.get(dow);
      return {
        name: DOW_LABELS[dow],
        주목률: d ? +(d.att / d.count).toFixed(2) : 0,
        방문률: d ? +(d.ent / d.count).toFixed(2) : 0,
      };
    });
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="요일별 주목률·방문률">
      <p className="text-xs text-muted-foreground mb-3">
        주목률과 방문률의 요일별 패턴 비교. 화요일 주목률 최저(4.3%), 일요일 최고(5.6%).
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 11 }} unit="%" />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="주목률" stroke={CHART_COLORS[0]} strokeWidth={2} dot={{ r: 4 }} />
          <Line type="monotone" dataKey="방문률" stroke={CHART_COLORS[2]} strokeWidth={2} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
