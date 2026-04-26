'use client';

import { useFilteredContentKpis } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

export default function ContentComparisonChart() {
  const { data: kpis, isLoading } = useFilteredContentKpis();

  if (isLoading) return <Spinner />;
  if (!kpis?.length) return null;

  const chartData = kpis.map((k) => ({
    name: (k.title ?? k.content_id).slice(0, 20),
    주목률: k.attention_rate_pct,
    방문률: k.entrance_rate_pct,
  }));

  return (
    <Card title="콘텐츠별 KPI 비교">
      <p className="text-xs text-gray-400 mb-4">
        Grouped Bar Chart - content_id별 주목률(Attention Rate)과 방문률(Entrance Rate) 비교.
        카테고리별 다중 지표를 한눈에 비교할 수 있어 가장 직관적인 차트 유형입니다.
      </p>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} margin={{ top: 30, right: 20, left: 0, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 11 }} interval={0} />
          <YAxis tick={{ fontSize: 12 }} unit="%" />
          <Tooltip formatter={(val) => `${Number(val).toFixed(1)}%`} />
          <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: 12, paddingBottom: 8 }} />
          <Bar dataKey="주목률" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="방문률" fill="#22c55e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
