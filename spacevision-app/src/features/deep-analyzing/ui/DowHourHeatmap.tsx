'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import {
  useKpiDowHour,
  useKpiDowHourByContent,
  useContentKpis,
  type KpiDowHourByContent,
  type KpiDowHour,
} from '@/entities/content-kpi';
import Card from '@/shared/ui/Card';
import Spinner from '@/shared/ui/Spinner';
import { DOW_LABELS } from '@/shared/config/constants';
import { formatNumber } from '@/shared/lib/formatters';

// ── Color scales ──────────────────────────────────────────

function blueScale(t: number) {
  // low(light blue) → high(deep blue)
  const r = Math.round(219 - t * 160);
  const g = Math.round(234 - t * 166);
  const b = Math.round(254 - t * 8);
  return `rgb(${r},${g},${b})`;
}

function orangeScale(t: number) {
  // low(light orange) → high(deep orange)
  const r = Math.round(255 - t * 16);
  const g = Math.round(237 - t * 148);
  const b = Math.round(213 - t * 183);
  return `rgb(${r},${g},${b})`;
}

function getColor(value: number, min: number, max: number, scale: (t: number) => string) {
  const t = max === min ? 0.5 : (value - min) / (max - min);
  return scale(Math.max(0, Math.min(1, t)));
}

// ── Types ─────────────────────────────────────────────────

type Metric = 'attention_rate_pct' | 'entrance_rate_pct';
type HeatmapCell = { value: number; impressions: number };
type HeatmapGrid = Map<string, HeatmapCell>;

const METRIC_LABELS: Record<Metric, string> = {
  attention_rate_pct: '주목률 (%)',
  entrance_rate_pct: '방문률 (%)',
};

const DOWS = [1, 2, 3, 4, 5, 6, 7];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MIN_IMPRESSIONS = 30; // 이 미만은 통계적으로 신뢰 불가

// ── Helpers ───────────────────────────────────────────────

function buildGrid(
  rows: KpiDowHourByContent[],
  contentId: string | null,
  metric: Metric,
): { grid: HeatmapGrid; min: number; max: number } {
  const filtered = contentId
    ? rows.filter((r) => r.content_id === contentId)
    : rows;

  // Aggregate by dow-hour
  const agg = new Map<string, { impressions: number; metricSum: number; count: number }>();
  filtered.forEach((r) => {
    const key = `${r.dow}-${r.hour}`;
    const cur = agg.get(key) ?? { impressions: 0, metricSum: 0, count: 0 };
    cur.impressions += r.impressions;
    cur.metricSum += r[metric];
    cur.count += 1;
    agg.set(key, cur);
  });

  const grid: HeatmapGrid = new Map();
  let min = Infinity, max = -Infinity;

  agg.forEach((v, key) => {
    const value = v.count > 0 ? v.metricSum / v.count : 0;
    grid.set(key, { value, impressions: v.impressions });
    // min/max only from statistically reliable cells
    if (v.impressions >= MIN_IMPRESSIONS) {
      if (value < min) min = value;
      if (value > max) max = value;
    }
  });

  if (min === Infinity) { min = 0; max = 0; }
  return { grid, min, max };
}

function buildGlobalGrid(
  globalData: KpiDowHour[],
  metric: Metric,
): { grid: HeatmapGrid; min: number; max: number } {
  const grid: HeatmapGrid = new Map();
  let min = Infinity, max = -Infinity;
  globalData.forEach((d) => {
    const key = `${d.dow}-${d.hour}`;
    const value = d[metric];
    grid.set(key, { value, impressions: d.impressions });
    if (d.impressions >= MIN_IMPRESSIONS) {
      if (value < min) min = value;
      if (value > max) max = value;
    }
  });
  if (min === Infinity) { min = 0; max = 0; }
  return { grid, min, max };
}

// ── Single heatmap renderer ───────────────────────────────

const CELL_W = 30; // px per hour cell
const LABEL_W = 40; // px for dow label column

function HeatmapPanel({
  label,
  grid,
  min,
  max,
  colorScale,
  metricLabel,
  hoveredKey,
  onHover,
}: {
  label: string;
  grid: HeatmapGrid;
  min: number;
  max: number;
  colorScale: (t: number) => string;
  metricLabel: string;
  hoveredKey: string | null;
  onHover: (key: string | null) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Find the center of data range and auto-scroll there
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let firstH = 23, lastH = 0;
    grid.forEach((_, key) => {
      const h = Number(key.split('-')[1]);
      if (h < firstH) firstH = h;
      if (h > lastH) lastH = h;
    });
    const centerH = (firstH + lastH) / 2;
    const scrollTarget = centerH * CELL_W - el.clientWidth / 2 + LABEL_W;
    el.scrollLeft = Math.max(0, scrollTarget);
  }, [grid]);

  return (
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium mb-2 text-center">{label}</p>
      <div ref={scrollRef} className="overflow-x-auto" onMouseLeave={() => onHover(null)}>
        <div
          className="grid gap-[2px]"
          style={{
            gridTemplateColumns: `${LABEL_W}px repeat(24, ${CELL_W}px)`,
            width: `${LABEL_W + 24 * (CELL_W + 2)}px`,
          }}
        >
          {/* Sticky header row (hours) */}
          <div className="sticky left-0 z-10 bg-card" />
          {HOURS.map((h) => (
            <div
              key={h}
              className="text-[9px] text-muted-foreground text-center pb-0.5"
              style={{
                fontWeight: hoveredKey?.endsWith(`-${h}`) ? 700 : 400,
                color: hoveredKey?.endsWith(`-${h}`) ? 'var(--foreground)' : undefined,
              }}
            >
              {h}
            </div>
          ))}
          {/* Data rows */}
          {DOWS.map((dow) => (
            <div key={`row-${dow}`} className="contents">
              <div
                className="sticky left-0 z-10 bg-card text-[11px] font-medium flex items-center justify-center"
                style={{
                  fontWeight: hoveredKey?.startsWith(`${dow}-`) ? 700 : 500,
                  color: hoveredKey?.startsWith(`${dow}-`) ? 'var(--foreground)' : undefined,
                }}
              >
                {DOW_LABELS[dow]}
              </div>
              {HOURS.map((h) => {
                const cellKey = `${dow}-${h}`;
                const cell = grid.get(cellKey);
                const isHovered = hoveredKey === cellKey;
                if (!cell) return (
                  <div
                    key={cellKey}
                    className="h-8 bg-muted/30 rounded-sm"
                    onMouseEnter={() => onHover(cellKey)}
                    style={isHovered ? { outline: '2px solid white', outlineOffset: '-1px', zIndex: 5, position: 'relative' } : undefined}
                  />
                );
                const isReliable = cell.impressions >= MIN_IMPRESSIONS;
                return (
                  <div
                    key={cellKey}
                    className="h-8 rounded-sm flex items-center justify-center cursor-default transition-[outline] duration-75"
                    onMouseEnter={() => onHover(cellKey)}
                    style={{
                      backgroundColor: isReliable
                        ? getColor(cell.value, min, max, colorScale)
                        : 'var(--muted)',
                      opacity: isReliable ? 1 : 0.4,
                      ...(isHovered
                        ? { outline: '2px solid white', outlineOffset: '-1px', zIndex: 5, position: 'relative' as const, boxShadow: '0 0 8px rgba(0,0,0,0.3)' }
                        : {}),
                    }}
                    title={
                      isReliable
                        ? `${DOW_LABELS[dow]} ${h}시 | ${metricLabel}: ${cell.value.toFixed(2)} | 노출: ${formatNumber(cell.impressions)}`
                        : `${DOW_LABELS[dow]} ${h}시 | 노출 ${cell.impressions}건 (표본 부족, ${MIN_IMPRESSIONS}건 미만)`
                    }
                  >
                    <span className={`text-[8px] font-medium drop-shadow-sm ${isReliable ? 'text-white' : 'text-muted-foreground'}`}>
                      {isReliable ? cell.value.toFixed(1) : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {/* Legend */}
      <div className="flex items-center justify-center gap-1.5 mt-2 text-[9px] text-muted-foreground">
        <span>낮음</span>
        <div className="flex gap-[1px]">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <div key={t} className="w-4 h-2.5 rounded-sm" style={{ backgroundColor: colorScale(t) }} />
          ))}
        </div>
        <span>높음</span>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────

export default function DowHourHeatmap() {
  const { data: globalData, isLoading: l1 } = useKpiDowHour();
  const { data: byContentData, isLoading: l2 } = useKpiDowHourByContent();
  const { data: contentKpis, isLoading: l3 } = useContentKpis();

  const [metric, setMetric] = useState<Metric>('attention_rate_pct');
  const [leftId, setLeftId] = useState<string>('__all__');
  const [rightId, setRightId] = useState<string>('__all__');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  // Build both grids
  const { leftGrid, leftMin, leftMax, rightGrid, rightMin, rightMax } = useMemo(() => {
    if (!globalData?.length || !byContentData?.length)
      return { leftGrid: new Map() as HeatmapGrid, leftMin: 0, leftMax: 0, rightGrid: new Map() as HeatmapGrid, rightMin: 0, rightMax: 0 };

    const buildSide = (id: string) =>
      id === '__all__'
        ? buildGlobalGrid(globalData, metric)
        : buildGrid(byContentData, id, metric);

    const left = buildSide(leftId);
    const right = buildSide(rightId);

    // Use shared min/max for fair comparison
    const sharedMin = Math.min(left.min, right.min);
    const sharedMax = Math.max(left.max, right.max);

    return {
      leftGrid: left.grid, leftMin: sharedMin, leftMax: sharedMax,
      rightGrid: right.grid, rightMin: sharedMin, rightMax: sharedMax,
    };
  }, [globalData, byContentData, metric, leftId, rightId]);

  const isLoading = l1 || l2 || l3;
  if (isLoading) return <Spinner />;
  if (!globalData?.length) return null;

  const contentOptions = [
    { value: '__all__', label: '전체' },
    ...(contentKpis ?? []).map((k) => ({
      value: k.content_id,
      label: (k.title ?? k.content_id).slice(0, 20),
    })),
  ];

  const getLabel = (id: string) =>
    id === '__all__' ? '전체' : (contentKpis?.find((k) => k.content_id === id)?.title ?? id).slice(0, 20);

  return (
    <Card title="요일 x 시간대 히트맵 비교">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">지표:</label>
          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value as Metric)}
            className="text-xs border rounded px-2 py-1 bg-background"
          >
            {Object.entries(METRIC_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">왼쪽:</label>
          <select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
            className="text-xs border rounded px-2 py-1 bg-background max-w-[160px]"
          >
            {contentOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <span className="text-sm font-bold text-muted-foreground">VS</span>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">오른쪽:</label>
          <select
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
            className="text-xs border rounded px-2 py-1 bg-background max-w-[160px]"
          >
            {contentOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-muted-foreground mb-3">
        색상·숫자 = {METRIC_LABELS[metric]}. 동일 스케일로 비교합니다.
        <span className="ml-2 text-muted-foreground/70">({MIN_IMPRESSIONS}건 미만 = 회색 처리, 표본 부족)</span>
      </p>

      {/* Side-by-side heatmaps */}
      <div className="flex gap-4">
        <HeatmapPanel
          label={getLabel(leftId)}
          grid={leftGrid}
          min={leftMin}
          max={leftMax}
          colorScale={blueScale}
          metricLabel={METRIC_LABELS[metric]}
          hoveredKey={hoveredKey}
          onHover={setHoveredKey}
        />
        <HeatmapPanel
          label={getLabel(rightId)}
          grid={rightGrid}
          min={rightMin}
          max={rightMax}
          colorScale={orangeScale}
          metricLabel={METRIC_LABELS[metric]}
          hoveredKey={hoveredKey}
          onHover={setHoveredKey}
        />
      </div>
    </Card>
  );
}
