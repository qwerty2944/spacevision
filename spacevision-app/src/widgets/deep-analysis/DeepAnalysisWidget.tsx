'use client';

import ContentFilter from '@/features/filtering-content/ui/ContentFilter';
import { useContentFilterStore } from '@/features/filtering-content/model/useContentFilterStore';
import Card from '@/shared/ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import DowHourHeatmap from '@/features/deep-analyzing/ui/DowHourHeatmap';
import DowImpressionsChart from '@/features/deep-analyzing/ui/DowImpressionsChart';
import HourlyImpressionsChart from '@/features/deep-analyzing/ui/HourlyImpressionsChart';
import AgeEngagementChart from '@/features/deep-analyzing/ui/AgeEngagementChart';

import DowEngagementChart from '@/features/deep-analyzing/ui/DowEngagementChart';
import HourlyEngagementChart from '@/features/deep-analyzing/ui/HourlyEngagementChart';
import HourlyAttentionChart from '@/features/deep-analyzing/ui/HourlyAttentionChart';
import AgeImpressionsChart from '@/features/deep-analyzing/ui/AgeImpressionsChart';
import AgeAttentionChart from '@/features/deep-analyzing/ui/AgeAttentionChart';

export default function DeepAnalysisWidget() {
  const count = useContentFilterStore((s) => s.selectedContentIds.length);

  return (
    <div className="space-y-6">
      {/* Content Filter */}
      <Card title={count > 0 ? `콘텐츠 필터 (${count}개 선택)` : '콘텐츠 필터'}>
        <ContentFilter />
      </Card>

      {/* 핵심 인사이트 4개 — 첫 화면에 표시 */}
      <div>
        <h2 className="text-lg font-semibold mb-1">핵심 인사이트</h2>
        <p className="text-sm text-muted-foreground mb-4">
          데이터에서 발견된 가장 중요한 4가지 패턴입니다.
        </p>
      </div>

      {/* 1. 히트맵 — 가장 임팩트 있는 전체 뷰 */}
      <DowHourHeatmap />

      {/* 2~4. 핵심 차트 3개 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <DowImpressionsChart />
        <HourlyImpressionsChart />
        <AgeEngagementChart />
      </div>

      {/* 상세 분석 탭 — 나머지 차트들 */}
      <div>
        <h2 className="text-lg font-semibold mb-1">상세 분석</h2>
        <p className="text-sm text-muted-foreground mb-4">
          각 차원별 세부 지표를 확인할 수 있습니다.
        </p>
      </div>

      <Tabs defaultValue="dow">
        <TabsList>
          <TabsTrigger value="dow">요일별</TabsTrigger>
          <TabsTrigger value="hour">시간대별</TabsTrigger>
          <TabsTrigger value="age">연령별</TabsTrigger>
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
      </Tabs>
    </div>
  );
}
