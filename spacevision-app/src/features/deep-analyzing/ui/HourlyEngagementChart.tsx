'use client';

import { useMemo } from 'react';
import { useFilteredKpiByHour } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { CHART_COLORS } from '@/shared/config/constants';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

export default function HourlyEngagementChart() {
  const { data, isLoading } = useFilteredKpiByHour();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byHour = new Map<number, { att: number; ent: number; count: number }>();
    data.forEach((d) => {
      const cur = byHour.get(d.hour) ?? { att: 0, ent: 0, count: 0 };
      cur.att += d.attention_rate_pct;
      cur.ent += d.entrance_rate_pct;
      cur.count += 1;
      byHour.set(d.hour, cur);
    });
    return Array.from({ length: 24 }, (_, h) => {
      const d = byHour.get(h);
      return {
        name: `${h}시`,
        주목률: d ? +(d.att / d.count).toFixed(2) : 0,
        방문률: d ? +(d.ent / d.count).toFixed(2) : 0,
      };
    });
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="시간대별 주목률·방문률 (KST)">
      <p className="text-xs text-muted-foreground mb-3">
        시간대별 주목률과 방문률 비교. 피크 타임에 두 지표 모두 상승하는지 확인.
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={1} />
          <YAxis tick={{ fontSize: 11 }} unit="%" />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="주목률" stroke={CHART_COLORS[0]} strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="방문률" stroke={CHART_COLORS[2]} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
