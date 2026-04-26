'use client';

import { useMemo } from 'react';
import { useFilteredContentKpis } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { GRADE_COLORS } from '@/shared/config/constants';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ZAxis, Legend, ReferenceLine,
} from 'recharts';

export default function PerformanceScatterChart() {
  const { data: kpis, isLoading } = useFilteredContentKpis();

  const { gradeGroups, avgAttention, avgEntrance } = useMemo(() => {
    if (!kpis?.length) return { gradeGroups: {}, avgAttention: 0, avgEntrance: 0 };

    // 아웃라이어 제외한 유효 데이터로 평균선 계산
    const valid = kpis.filter((k) => !k.is_outlier);
    const validCount = valid.length || 1;
    const avgAttention = valid.reduce((s, k) => s + k.attention_rate_pct, 0) / validCount;
    const avgEntrance = valid.reduce((s, k) => s + k.entrance_rate_pct, 0) / validCount;

    const groups: Record<string, Array<{ x: number; y: number; z: number; name: string }>> = {};
    // 아웃라이어는 스캐터에서 제외
    valid.forEach((k) => {
      const grade = k.performance_grade;
      if (!groups[grade]) groups[grade] = [];
      groups[grade].push({
        x: k.attention_rate_pct,
        y: k.entrance_rate_pct,
        z: k.total_impressions,
        name: k.title ?? k.content_id,
      });
    });

    return { gradeGroups: groups, avgAttention, avgEntrance };
  }, [kpis]);

  if (isLoading) return <Spinner />;
  if (!kpis?.length) return null;

  const maxImpressions = Math.max(...kpis.map((k) => k.total_impressions));

  return (
    <Card title="성과 등급 스캐터 플롯">
      <p className="text-xs text-gray-400 mb-4">
        Scatter Chart - X=주목률, Y=방문률, 버블크기=노출수, 색상=등급.
        4사분면 분석으로 스타 콘텐츠와 비전환 콘텐츠를 식별합니다.
      </p>
      <ResponsiveContainer width="100%" height={450}>
        <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis type="number" dataKey="x" name="주목률" unit="%" tick={{ fontSize: 12 }} />
          <YAxis type="number" dataKey="y" name="방문률" unit="%" tick={{ fontSize: 12 }} />
          <ZAxis type="number" dataKey="z" range={[100, 1000]} name="노출수" />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="bg-white shadow-lg rounded-lg p-3 text-xs border text-gray-700">
                  <p className="font-bold text-gray-900">{d.name}</p>
                  <p>주목률: {d.x.toFixed(1)}%</p>
                  <p>방문률: {d.y.toFixed(1)}%</p>
                  <p>노출수: {d.z.toLocaleString()}</p>
                </div>
              );
            }}
          />
          <Legend />
          <ReferenceLine x={avgAttention} stroke="#999" strokeDasharray="3 3" label="평균 주목률" />
          <ReferenceLine y={avgEntrance} stroke="#999" strokeDasharray="3 3" label="평균 방문률" />
          {Object.entries(gradeGroups).map(([grade, points]) => (
            <Scatter
              key={grade}
              name={`등급 ${grade}`}
              data={points}
              fill={GRADE_COLORS[grade] || '#999'}
              fillOpacity={0.7}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </Card>
  );
}
