'use client';

import { useMemo } from 'react';
import { useFilteredKpiByAge } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { AGE_GROUP_ORDER, AGE_LABELS, CHART_COLORS } from '@/shared/config/constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function AgeImpressionsChart() {
  const { data, isLoading } = useFilteredKpiByAge();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byAge = new Map<string, number>();
    data.forEach((d) => {
      byAge.set(d.age_group, (byAge.get(d.age_group) ?? 0) + d.impressions);
    });
    return AGE_GROUP_ORDER.map((ag) => ({
      name: AGE_LABELS[ag] ?? ag,
      노출수: byAge.get(ag) ?? 0,
    }));
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="연령대별 노출수">
      <p className="text-xs text-muted-foreground mb-3">
        18-29세가 전체 노출의 68%를 차지. 젊은 층 타겟 콘텐츠 효과를 확인.
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip formatter={(val) => Number(val).toLocaleString()} />
          <Bar dataKey="노출수" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
