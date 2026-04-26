'use client';

import { type ReactNode } from 'react';
import KpiSummaryCards from '@/features/viewing-dashboard/ui/KpiSummaryCards';
import ContentRankingTable from '@/features/viewing-dashboard/ui/ContentRankingTable';
import PerformanceScatterChart from '@/features/comparing-content/ui/PerformanceScatterChart';
import DailyTrendChart from '@/features/analyzing-trends/ui/DailyTrendChart';
import DemographicDistribution from '@/features/exploring-demographics/ui/DemographicDistribution';
import GradeDistributionChart from '@/features/analyzing-grades/ui/GradeDistributionChart';
import ContentFilter from '@/features/filtering-content/ui/ContentFilter';
import { useContentFilterStore } from '@/features/filtering-content/model/useContentFilterStore';
import Card from '@/shared/ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

// Deep analysis charts
import DowHourHeatmap from '@/features/deep-analyzing/ui/DowHourHeatmap';
import DowImpressionsChart from '@/features/deep-analyzing/ui/DowImpressionsChart';
import HourlyImpressionsChart from '@/features/deep-analyzing/ui/HourlyImpressionsChart';
import AgeEngagementChart from '@/features/deep-analyzing/ui/AgeEngagementChart';
import DowEngagementChart from '@/features/deep-analyzing/ui/DowEngagementChart';
import HourlyEngagementChart from '@/features/deep-analyzing/ui/HourlyEngagementChart';
import HourlyAttentionChart from '@/features/deep-analyzing/ui/HourlyAttentionChart';
import AgeImpressionsChart from '@/features/deep-analyzing/ui/AgeImpressionsChart';
import AgeAttentionChart from '@/features/deep-analyzing/ui/AgeAttentionChart';

/* ── Filter scope indicator ── */

function FilterScope({
  children,
  filtered,
}: {
  children: ReactNode;
  filtered: boolean;
}) {
  const count = useContentFilterStore((s) => s.selectedContentIds.length);
  if (count === 0) return <>{children}</>;

  return (
    <div
      className={
        filtered
          ? 'relative border-l-[3px] border-primary pl-3 rounded-sm'
          : 'relative border-l-[3px] border-muted-foreground/25 pl-3 rounded-sm opacity-80'
      }
    >
      <span
        className={`absolute -top-2.5 left-3 z-10 text-[10px] font-medium px-2 py-0.5 rounded-full ${
          filtered
            ? 'bg-primary/10 text-primary'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {filtered ? `필터 적용중 (${count})` : '전체 데이터'}
      </span>
      {children}
    </div>
  );
}

/* ── Dashboard ── */

export default function DashboardWidget() {
  const count = useContentFilterStore((s) => s.selectedContentIds.length);

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <FilterScope filtered>
        <KpiSummaryCards />
      </FilterScope>

      {/* Content Filter */}
      <Card title={count > 0 ? `콘텐츠 필터 (${count}개 선택)` : '콘텐츠 필터'}>
        <ContentFilter />
      </Card>

      {/* Scatter Plot */}
      <FilterScope filtered>
        <PerformanceScatterChart />
      </FilterScope>

      {/* 등급 분포 + 일별 추이 */}
      <FilterScope filtered>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <GradeDistributionChart />
          <DailyTrendChart />
        </div>
      </FilterScope>

      {/* 핵심 차트 3개 */}
      <FilterScope filtered>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <DowImpressionsChart />
          <HourlyImpressionsChart />
          <AgeEngagementChart />
        </div>
      </FilterScope>

      {/* 상세 분석 탭 */}
      <FilterScope filtered>
        <Tabs defaultValue="dow">
          <TabsList>
            <TabsTrigger value="dow">요일별</TabsTrigger>
            <TabsTrigger value="hour">시간대별</TabsTrigger>
            <TabsTrigger value="age">연령별</TabsTrigger>
            <TabsTrigger value="demo">인구통계</TabsTrigger>
            <TabsTrigger value="ranking">콘텐츠 순위</TabsTrigger>
          </TabsList>

          <TabsContent value="dow" className="space-y-6 mt-4">
            <DowEngagementChart />
          </TabsContent>

          <TabsContent value="hour" className="space-y-6 mt-4">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <HourlyEngagementChart />
              <HourlyAttentionChart />
            </div>
          </TabsContent>

          <TabsContent value="age" className="space-y-6 mt-4">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <AgeImpressionsChart />
              <AgeAttentionChart />
            </div>
          </TabsContent>

          <TabsContent value="demo" className="space-y-6 mt-4">
            <DemographicDistribution />
          </TabsContent>

          <TabsContent value="ranking" className="space-y-6 mt-4">
            <Card title="콘텐츠 종합 순위">
              <p className="text-xs text-muted-foreground mb-4">
                Sortable Table - 5개 이상 KPI를 동시에 비교·정렬하여 액션 가능한 인사이트를 제공합니다.
              </p>
              <ContentRankingTable />
            </Card>
          </TabsContent>
        </Tabs>
      </FilterScope>

      {/* 요일×시간 히트맵 비교 — 자체 콘텐츠 선택, 필터 미적용 */}
      <FilterScope filtered={false}>
        <DowHourHeatmap />
      </FilterScope>
    </div>
  );
}
