'use client';

import { useState } from 'react';
import { useFilteredContentKpis } from '@/entities/content-kpi';
import Badge from '@/shared/ui/Badge';
import Spinner from '@/shared/ui/Spinner';
import { formatNumber, formatPercent } from '@/shared/lib/formatters';
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from '@/components/ui/table';

type SortKey = 'total_impressions' | 'attention_rate_pct' | 'entrance_rate_pct' | 'avg_attention_sec' | 'performance_grade';

const GRADE_ORDER: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, F: 4 };

export default function ContentRankingTable() {
  const { data: kpis, isLoading } = useFilteredContentKpis();
  const [sortKey, setSortKey] = useState<SortKey>('total_impressions');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  if (isLoading) return <Spinner />;
  if (!kpis?.length) return null;

  const sorted = [...kpis].sort((a, b) => {
    let diff: number;
    if (sortKey === 'performance_grade') {
      diff = (GRADE_ORDER[a.performance_grade] ?? 5) - (GRADE_ORDER[b.performance_grade] ?? 5);
    } else {
      diff = (a[sortKey] as number) - (b[sortKey] as number);
    }
    return sortDir === 'desc' ? -diff : diff;
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const arrow = (key: SortKey) =>
    sortKey === key ? (sortDir === 'desc' ? ' \u25BC' : ' \u25B2') : '';

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>콘텐츠</TableHead>
          <TableHead className="cursor-pointer select-none" onClick={() => handleSort('performance_grade')}>
            등급{arrow('performance_grade')}
          </TableHead>
          <TableHead className="cursor-pointer select-none" onClick={() => handleSort('total_impressions')}>
            노출{arrow('total_impressions')}
          </TableHead>
          <TableHead className="cursor-pointer select-none" onClick={() => handleSort('attention_rate_pct')}>
            주목률{arrow('attention_rate_pct')}
          </TableHead>
          <TableHead className="cursor-pointer select-none" onClick={() => handleSort('entrance_rate_pct')}>
            방문률{arrow('entrance_rate_pct')}
          </TableHead>
          <TableHead className="cursor-pointer select-none" onClick={() => handleSort('avg_attention_sec')}>
            평균주목(초){arrow('avg_attention_sec')}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((k) => (
          <TableRow key={k.content_id} className={k.is_outlier ? 'opacity-50' : ''}>
            <TableCell className="font-medium max-w-[200px] truncate" title={k.title ?? k.content_id}>
              {k.title ?? k.content_id}
              {k.is_outlier && <span className="ml-1 text-xs text-muted-foreground">(저노출)</span>}
            </TableCell>
            <TableCell><Badge grade={k.performance_grade} /></TableCell>
            <TableCell className="tabular-nums">{formatNumber(k.total_impressions)}</TableCell>
            <TableCell className="tabular-nums">{formatPercent(k.attention_rate_pct)}</TableCell>
            <TableCell className="tabular-nums">{formatPercent(k.entrance_rate_pct)}</TableCell>
            <TableCell className="tabular-nums">{k.avg_attention_sec.toFixed(2)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
