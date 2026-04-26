'use client';

import { useMemo } from 'react';
import { useFilteredKpiByHour } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { CHART_COLORS } from '@/shared/config/constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function HourlyAttentionChart() {
  const { data, isLoading } = useFilteredKpiByHour();

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const byHour = new Map<number, { totalSec: number; totalImps: number }>();
    data.forEach((d) => {
      const cur = byHour.get(d.hour) ?? { totalSec: 0, totalImps: 0 };
      cur.totalSec += d.total_attention_sec;
      cur.totalImps += d.impressions;
      byHour.set(d.hour, cur);
    });
    return Array.from({ length: 24 }, (_, h) => {
      const d = byHour.get(h);
      return {
        name: `${h}시`,
        평균주목시간: d && d.totalImps > 0 ? +(d.totalSec / d.totalImps).toFixed(2) : 0,
      };
    });
  }, [data]);

  if (isLoading) return <Spinner />;
  if (!data?.length) return null;

  return (
    <Card title="시간대별 평균 주목시간 (초)">
      <p className="text-xs text-muted-foreground mb-3">
        노출 1회당 평균 주목 시간. 긴 주목시간은 콘텐츠 관여도가 높음을 의미.
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={1} />
          <YAxis tick={{ fontSize: 11 }} unit="초" />
          <Tooltip />
          <Bar dataKey="평균주목시간" fill={CHART_COLORS[5]} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
