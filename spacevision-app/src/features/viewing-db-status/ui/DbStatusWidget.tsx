'use client';

import { useDbStatus, TableStatus } from '@/entities/db-status';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import ContentRankingTable from '@/features/viewing-dashboard/ui/ContentRankingTable';
import DailyTrendChart from '@/features/analyzing-trends/ui/DailyTrendChart';
import DemographicDistribution from '@/features/exploring-demographics/ui/DemographicDistribution';

function formatCount(n: number) {
  return n.toLocaleString('ko-KR');
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function TypeBadge({ type }: { type: string }) {
  const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
    'BASE TABLE': 'default',
    'VIEW': 'secondary',
    'CONFIG TABLE': 'outline',
  };
  return (
    <Badge variant={variants[type] ?? 'outline'}>{type}</Badge>
  );
}

function StatusTable({
  title,
  items,
  showDateRange,
}: {
  title: string;
  items: TableStatus[];
  showDateRange?: boolean;
}) {
  return (
    <Card title={title}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>테이블</TableHead>
            <TableHead>유형</TableHead>
            <TableHead className="text-right">행 수</TableHead>
            <TableHead className="text-right">콘텐츠 수</TableHead>
            {showDateRange && (
              <>
                <TableHead>시작일</TableHead>
                <TableHead>종료일</TableHead>
              </>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.name}>
              <TableCell className="font-mono font-medium">{item.name}</TableCell>
              <TableCell><TypeBadge type={item.type} /></TableCell>
              <TableCell className="text-right tabular-nums">{formatCount(item.row_count)}</TableCell>
              <TableCell className="text-right tabular-nums">{item.unique_contents}</TableCell>
              {showDateRange && (
                <>
                  <TableCell className="text-muted-foreground text-xs">{formatDate(item.earliest)}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{formatDate(item.latest)}</TableCell>
                </>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

export default function DbStatusWidget() {
  const { data, isLoading, dataUpdatedAt } = useDbStatus();

  if (isLoading) return <Spinner />;
  if (!data) return <p className="text-muted-foreground">데이터를 불러올 수 없습니다.</p>;

  const totalRawRows = data.tables.reduce((s, t) => s + t.row_count, 0);
  const totalViewRows = data.views.reduce((s, v) => s + v.row_count, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-sm text-muted-foreground">원시 데이터 총 행 수</p>
          <p className="text-2xl font-bold mt-1">{formatCount(totalRawRows)}</p>
          <p className="text-xs text-muted-foreground mt-1">{data.tables.length}개 테이블</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">View 총 행 수</p>
          <p className="text-2xl font-bold mt-1">{formatCount(totalViewRows)}</p>
          <p className="text-xs text-muted-foreground mt-1">{data.views.length}개 View</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">고유 콘텐츠 수</p>
          <p className="text-2xl font-bold mt-1">{data.tables[0]?.unique_contents ?? 0}</p>
          <p className="text-xs text-muted-foreground mt-1">content_id 기준</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">마지막 조회</p>
          <p className="text-2xl font-bold mt-1">
            {new Date(dataUpdatedAt).toLocaleTimeString('ko-KR')}
          </p>
          <p className="text-xs text-muted-foreground mt-1">클라이언트 기준</p>
        </Card>
      </div>

      {/* Pipeline Overview */}
      <Card title="데이터 파이프라인">
        <div className="flex items-center gap-2 text-sm flex-wrap">
          <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg font-mono">CSV 업로드</span>
          <span className="text-muted-foreground">→</span>
          <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg font-mono">raw_content_performance</span>
          <span className="text-muted-foreground">→</span>
          <span className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-lg font-mono">content_kpi (View)</span>
          <span className="text-muted-foreground">→</span>
          <span className="px-3 py-1.5 border rounded-lg font-mono">content_kpi_graded (V)</span>
        </div>
        <div className="flex items-center gap-2 text-sm mt-2 flex-wrap">
          <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg font-mono">CSV 업로드</span>
          <span className="text-muted-foreground">&rarr;</span>
          <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg font-mono">raw_player_history</span>
          <span className="text-muted-foreground">→</span>
          <span className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-lg font-mono">player_kpi (View)</span>
        </div>
      </Card>

      {/* Raw Tables */}
      <StatusTable
        title="원시 데이터 테이블"
        items={data.tables}
        showDateRange
      />

      {/* View */}
      <StatusTable
        title="View (실시간 집계)"
        items={data.views}
      />

      {/* 일별 성과 추이 */}
      <DailyTrendChart />

      {/* 연령대 성별 분포 */}
      <DemographicDistribution />

      {/* 콘텐츠 성과 랭킹 */}
      <Card title="콘텐츠 성과 랭킹">
        <ContentRankingTable />
      </Card>

      {/* Config */}
      {data.config && (
        <Card title="설정 테이블">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>테이블</TableHead>
                <TableHead>유형</TableHead>
                <TableHead className="text-right">행 수</TableHead>
                <TableHead>마지막 갱신</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.config.map((item) => (
                <TableRow key={item.name}>
                  <TableCell className="font-mono font-medium">{item.name}</TableCell>
                  <TableCell><TypeBadge type={item.type} /></TableCell>
                  <TableCell className="text-right tabular-nums">{formatCount(item.row_count)}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{formatDate(item.updated_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
