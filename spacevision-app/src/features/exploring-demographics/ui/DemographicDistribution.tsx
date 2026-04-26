'use client';

import { useMemo } from 'react';
import { useFilteredContentKpis } from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { AGE_GROUPS, AGE_LABELS, CHART_COLORS } from '@/shared/config/constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const AGE_FIELD_MAP: Record<string, string> = {
  '17-': 'age_17_under',
  '18-29': 'age_18_29',
  '30-39': 'age_30_39',
  '40-49': 'age_40_49',
  '50-59': 'age_50_59',
  '60+': 'age_60_plus',
};

const AGE_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function DemographicDistribution() {
  const { data: kpis, isLoading } = useFilteredContentKpis();

  const { ageData, genderData } = useMemo(() => {
    if (!kpis?.length) return { ageData: [], genderData: [] };

    // Stacked bar: age distribution per content
    const ageData = kpis.map((k) => {
      const entry: Record<string, string | number> = {
        name: (k.title ?? k.content_id).slice(0, 18),
      };
      AGE_GROUPS.forEach((ag) => {
        entry[AGE_LABELS[ag]] = k[AGE_FIELD_MAP[ag] as keyof typeof k] as number;
      });
      return entry;
    });

    // Pie: overall gender distribution
    const totalMale = kpis.reduce((s, k) => s + k.male_count, 0);
    const totalFemale = kpis.reduce((s, k) => s + k.female_count, 0);
    const totalUnknown = kpis.reduce(
      (s, k) => s + k.total_impressions - k.male_count - k.female_count,
      0
    );
    const genderData = [
      { name: '남성', value: totalMale },
      { name: '여성', value: totalFemale },
      ...(totalUnknown > 0 ? [{ name: '미상', value: totalUnknown }] : []),
    ];

    return { ageData, genderData };
  }, [kpis]);

  if (isLoading) return <Spinner />;
  if (!kpis?.length) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card title="연령대 분포 (콘텐츠별)" className="lg:col-span-2">
        <p className="text-xs text-muted-foreground mb-4">
          Stacked Bar - 콘텐츠별 타겟 연령 불일치와 편향을 발견할 수 있습니다.
        </p>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={ageData} margin={{ top: 30, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 10 }} interval={0} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: 12, paddingBottom: 8 }} />
            {AGE_GROUPS.map((ag, i) => (
              <Bar key={ag} dataKey={AGE_LABELS[ag]} stackId="age" fill={AGE_COLORS[i]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card title="성별 분포">
        <p className="text-xs text-muted-foreground mb-4">
          Pie Chart - 전체 성별 비율을 직관적으로 파악합니다.
        </p>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={genderData}
              cx="50%"
              cy="50%"
              outerRadius={100}
              dataKey="value"
              label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
            >
              {genderData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i]} />
              ))}
            </Pie>
            <Tooltip formatter={(val) => Number(val).toLocaleString()} />
          </PieChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
