'use client';

import { useMemo } from 'react';
import { useFilteredKpiByAge } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { AGE_GROUP_ORDER, AGE_LABELS, CHART_COLORS } from '@/shared/config/constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function AgeAttentionChart() {
  const { data, isLoading } = useFilteredKpiByAge();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byAge = new Map<string, { totalSec: number; totalImps: number }>();
    data.forEach((d) => {
      const cur = byAge.get(d.age_group) ?? { totalSec: 0, totalImps: 0 };
      cur.totalSec += d.total_attention_sec;
      cur.totalImps += d.impressions;
      byAge.set(d.age_group, cur);
    });
    return AGE_GROUP_ORDER.map((ag) => {
      const d = byAge.get(ag);
      return {
        name: AGE_LABELS[ag] ?? ag,
        평균주목시간: d && d.totalImps > 0 ? +(d.totalSec / d.totalImps).toFixed(2) : 0,
      };
    });
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="연령대별 평균 주목시간 (초)">
      <p className="text-xs text-muted-foreground mb-3">
        연령대별 1회 노출당 평균 주목 시간. 콘텐츠 관여도의 연령별 차이를 보여줍니다.
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} unit="초" />
          <Tooltip />
          <Bar dataKey="평균주목시간" fill={CHART_COLORS[6]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
