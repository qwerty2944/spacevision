'use client';

import { useState, useMemo } from 'react';
import { useDailyTrends } from '@/entities/content-kpi';
import { useContentFilterStore } from '@/features/filtering-content/model/useContentFilterStore';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { CHART_COLORS } from '@/shared/config/constants';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

type Metric = 'attention_rate_pct' | 'entrance_rate_pct' | 'impressions';

const METRIC_LABELS: Record<Metric, string> = {
  attention_rate_pct: '주목률 (%)',
  entrance_rate_pct: '방문률 (%)',
  impressions: '노출 수',
};

export default function DailyTrendChart() {
  const selectedContentIds = useContentFilterStore((s) => s.selectedContentIds);
  const { data: trends, isLoading } = useDailyTrends();
  const [metric, setMetric] = useState<Metric>('attention_rate_pct');

  const { contentIds, titleMap, chartData } = useMemo(() => {
    if (!trends?.length) return { contentIds: [], titleMap: {} as Record<string, string>, chartData: [] };

    const allContentIds = [...new Set(trends.map((t) => t.content_id))];
    const filtered = selectedContentIds.length > 0
      ? allContentIds.filter((id) => selectedContentIds.includes(id))
      : allContentIds.slice(0, 6); // default show top 6

    // Build content_id → title map
    const titleMap: Record<string, string> = {};
    filtered.forEach((cid) => {
      const row = trends.find((t) => t.content_id === cid);
      titleMap[cid] = (row?.title ?? cid).slice(0, 18);
    });

    const allDates = [...new Set(trends.map((t) => t.play_date))].sort();

    const data = allDates.map((date) => {
      const entry: Record<string, string | number> = { date: date.slice(5) }; // MM-DD
      filtered.forEach((cid) => {
        const row = trends.find((t) => t.content_id === cid && t.play_date === date);
        entry[cid] = row ? row[metric] : 0;
      });
      return entry;
    });

    return { contentIds: filtered, titleMap, chartData: data };
  }, [trends, metric, selectedContentIds]);

  if (isLoading) return <Spinner />;
  if (!trends?.length) return null;

  return (
    <Card title="일별 성과 추이">
      <div className="flex items-center gap-2 mb-4">
        <p className="text-xs text-muted-foreground flex-1">
          Line Chart - 시계열 추세 파악에 표준적인 차트. 요일 패턴, 콘텐츠 피로도, 이상 날짜를 감지할 수 있습니다.
        </p>
        <select
          value={metric}
          onChange={(e) => setMetric(e.target.value as Metric)}
          className="text-sm border rounded px-2 py-1"
        >
          {Object.entries(METRIC_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          {contentIds.map((cid, i) => (
            <Line
              key={cid}
              type="monotone"
              dataKey={cid}
              stroke={CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={2}
              dot={false}
              name={titleMap[cid]}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
