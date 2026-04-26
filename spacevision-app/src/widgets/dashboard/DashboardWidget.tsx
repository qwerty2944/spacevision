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

      {/* Scatter Plot — 비교 */}
      <FilterScope filtered>
        <PerformanceScatterChart />
        <div className="mt-2 border border-red-200 bg-red-50 rounded-lg p-4 text-sm text-red-700 leading-relaxed space-y-1">
          <p><strong>왜 이 차트를 선택했는가:</strong> 산점도(Scatter Plot)는 두 개의 연속형 KPI를 축으로 놓고 각 콘텐츠의 상대적 위치를 한눈에 비교할 수 있습니다. PCA 등급(A~F)을 색상으로 매핑하여 &quot;성과가 좋은 콘텐츠는 어디에 위치하는가&quot;를 직관적으로 보여줍니다.</p>
          <p><strong>전달하려는 인사이트:</strong> 주목률(attention_rate)과 방문률(entrance_rate) 두 축에서 콘텐츠 간 성과 격차와 군집 패턴을 파악합니다. 우측 상단에 위치할수록 두 KPI 모두 높은 &quot;고성과 콘텐츠&quot;임을 알 수 있습니다.</p>
          <p><strong>대안:</strong> 버블 차트(노출 수를 크기로 추가), 레이더 차트(3개 이상 KPI 동시 비교), 또는 평행 좌표 플롯(Parallel Coordinates)으로 다차원 비교도 가능합니다.</p>
        </div>
      </FilterScope>

      {/* 등급 분포 + 일별 추이 */}
      <FilterScope filtered>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div>
            <GradeDistributionChart />
            <div className="mt-2 border border-red-200 bg-red-50 rounded-lg p-4 text-sm text-red-700 leading-relaxed space-y-1">
              <p><strong>왜 이 차트를 선택했는가:</strong> 막대 그래프(Bar Chart)는 범주형 데이터(등급 A~F)의 분포를 비교하는 데 가장 적합합니다. 각 등급에 몇 개의 콘텐츠가 속하는지 즉시 파악할 수 있습니다.</p>
              <p><strong>전달하려는 인사이트:</strong> PCA 기반 등급의 분포를 통해 전체 콘텐츠 풀의 품질 수준을 진단합니다. 특정 등급에 편중되어 있다면 콘텐츠 전략 재검토가 필요합니다.</p>
              <p><strong>대안:</strong> 파이 차트(비율 강조), 트리맵(계층적 구성), 와플 차트(Waffle Chart, 비율의 직관적 표현)로도 분포를 나타낼 수 있습니다.</p>
            </div>
          </div>
          <div>
            <DailyTrendChart />
            <div className="mt-2 border border-red-200 bg-red-50 rounded-lg p-4 text-sm text-red-700 leading-relaxed space-y-1">
              <p><strong>왜 이 차트를 선택했는가:</strong> 꺾은선 그래프(Line Chart)는 시간 축을 따라 KPI의 변화 추세를 추적하는 데 최적입니다. 여러 콘텐츠의 추이를 겹쳐서 비교할 수 있습니다.</p>
              <p><strong>전달하려는 인사이트:</strong> 일별 노출 수·주목률의 상승/하락 추세, 특정 날짜의 이상치(급등·급락), 콘텐츠 간 성과 역전 시점을 포착합니다.</p>
              <p><strong>대안:</strong> 영역 차트(Area Chart, 누적 비중 강조), 스파크라인(Sparkline, 요약형), 캔들스틱 차트(변동 범위 표현)로도 추세를 시각화할 수 있습니다.</p>
            </div>
          </div>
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
        <div className="mt-2 border border-red-200 bg-red-50 rounded-lg p-4 text-sm text-red-700 leading-relaxed space-y-1">
          <p><strong>왜 이 차트를 선택했는가:</strong> 히트맵(Heatmap)은 두 범주형 차원(요일 × 시간대)의 교차 패턴을 색상 농도로 표현하여, 2차원 분포를 단일 뷰에서 파악할 수 있습니다.</p>
          <p><strong>전달하려는 인사이트:</strong> &quot;어떤 요일의 몇 시에 노출이 집중되는가&quot;를 파악하여, 콘텐츠 스케줄링과 광고 편성 최적화에 직접 활용할 수 있습니다. 예를 들어, 특정 콘텐츠가 평일 오후에만 성과가 높다면 해당 시간대에 집중 편성하는 전략이 가능합니다.</p>
          <p><strong>대안:</strong> 3D 서피스 플롯(입체적 분포), 버블 매트릭스(크기+색상으로 이중 인코딩), 소규모 다중 차트(Small Multiples, 요일별 시간대 라인 차트 병렬 배치)로도 동일 패턴을 표현할 수 있습니다.</p>
        </div>
      </FilterScope>
    </div>
  );
}
