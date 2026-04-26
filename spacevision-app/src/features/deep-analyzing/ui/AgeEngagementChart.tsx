'use client';

import { useMemo } from 'react';
import { useFilteredKpiByAge } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { AGE_GROUP_ORDER, AGE_LABELS, CHART_COLORS } from '@/shared/config/constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

export default function AgeEngagementChart() {
  const { data, isLoading } = useFilteredKpiByAge();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byAge = new Map<string, { att: number; ent: number; count: number }>();
    data.forEach((d) => {
      const cur = byAge.get(d.age_group) ?? { att: 0, ent: 0, count: 0 };
      cur.att += d.attention_rate_pct;
      cur.ent += d.entrance_rate_pct;
      cur.count += 1;
      byAge.set(d.age_group, cur);
    });
    return AGE_GROUP_ORDER.map((ag) => {
      const d = byAge.get(ag);
      return {
        name: AGE_LABELS[ag] ?? ag,
        주목률: d ? +(d.att / d.count).toFixed(2) : 0,
        방문률: d ? +(d.ent / d.count).toFixed(2) : 0,
      };
    });
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="연령대별 주목률·방문률">
      <p className="text-xs text-muted-foreground mb-3">
        연령 증가 시 주목률은 감소하나 방문률은 유지 — 고연령층은 관심 시 전환율이 높음.
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} unit="%" />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="주목률" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
          <Bar dataKey="방문률" fill={CHART_COLORS[2]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
