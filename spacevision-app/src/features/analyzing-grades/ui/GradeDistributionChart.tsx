'use client';

import { useMemo } from 'react';
import { useFilteredContentKpis } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { GRADE_COLORS } from '@/shared/config/constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';

const GRADES = ['A', 'B', 'C', 'D', 'F'] as const;

export default function GradeDistributionChart() {
  const { data: kpis, isLoading } = useFilteredContentKpis();

  const chartData = useMemo(() => {
    if (!kpis?.length) return [];

    const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    kpis.forEach((k) => {
      const g = k.performance_grade;
      if (g in counts) counts[g]++;
    });

    const total = kpis.length;
    return GRADES.map((grade) => ({
      grade,
      count: counts[grade],
      label: `${counts[grade]}개 (${((counts[grade] / total) * 100).toFixed(1)}%)`,
    }));
  }, [kpis]);

  if (isLoading) return <Spinner />;
  if (!kpis?.length) return null;

  return (
    <Card title="성과 등급 분포">
      <p className="text-xs text-muted-foreground mb-4">
        Horizontal Bar - 순서형 등급(A~F) 비교에 최적. 포트폴리오 건강도를 한눈에 파악합니다.
      </p>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 80, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="grade" tick={{ fontSize: 14, fontWeight: 600 }} width={30} />
          <Tooltip
            formatter={(value) => [`${value}개`, '콘텐츠 수']}
            labelFormatter={(label) => `${label}등급`}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={28}>
            {chartData.map((entry) => (
              <Cell key={entry.grade} fill={GRADE_COLORS[entry.grade]} />
            ))}
            <LabelList dataKey="label" position="right" style={{ fontSize: 11, fill: '#6b7280' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
