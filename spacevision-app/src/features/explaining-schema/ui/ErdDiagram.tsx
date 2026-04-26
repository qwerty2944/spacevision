'use client';

import {
  ReactFlow,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeProps,
  MarkerType,
  Background,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

/* ── Custom Node ── */

type TableNodeData = {
  label: string;
  columns: string;
  color: 'blue' | 'purple' | 'green' | 'amber';
  subtitle?: string;
};

const COLORS: Record<string, { bg: string; header: string; text: string; border: string }> = {
  blue:   { bg: '#eff6ff', header: '#bfdbfe', text: '#1e3a5f', border: '#93c5fd' },
  purple: { bg: '#faf5ff', header: '#e9d5ff', text: '#581c87', border: '#c084fc' },
  green:  { bg: '#f0fdf4', header: '#bbf7d0', text: '#14532d', border: '#86efac' },
  amber:  { bg: '#fffbeb', header: '#fde68a', text: '#78350f', border: '#fcd34d' },
};

function TableNode({ data }: NodeProps<Node<TableNodeData>>) {
  const c = COLORS[data.color] ?? COLORS.blue;
  return (
    <>
      <Handle type="target" position={Position.Top} style={{ background: '#94a3b8', width: 6, height: 6 }} />
      <div
        style={{
          borderColor: c.border, backgroundColor: c.bg,
          borderWidth: 2, borderStyle: 'solid', borderRadius: 8,
          minWidth: 150, overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}
      >
        <div style={{ backgroundColor: c.header, padding: '4px 8px' }}>
          <div style={{ fontWeight: 700, color: c.text, fontSize: 11, lineHeight: 1.3 }}>{data.label}</div>
          {data.subtitle && (
            <div style={{ color: c.text, opacity: 0.7, fontSize: 9 }}>{data.subtitle}</div>
          )}
        </div>
        <div
          style={{
            padding: '5px 8px', fontFamily: 'ui-monospace, monospace',
            color: '#555', whiteSpace: 'pre-line', lineHeight: 1.5, fontSize: 9,
          }}
        >
          {data.columns}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#94a3b8', width: 6, height: 6 }} />
    </>
  );
}

const nodeTypes = { table: TableNode };

/* ── Nodes ── */

const nodes: Node[] = [
  // ── Raw 테이블 ──
  { id: 'rcp', type: 'table', position: { x: 0, y: 0 },
    data: { label: 'raw_content_performance', color: 'blue', subtitle: '319K rows · 인덱스 4개',
      columns: 'content_id · title · content_group\nplay_at · attention_sec\nis_attention · is_entrance\nage · gender · audience_id' } },
  { id: 'rph', type: 'table', position: { x: 500, y: 0 },
    data: { label: 'raw_player_history', color: 'purple', subtitle: '257K rows',
      columns: 'content_id · content_title\naction (PLAY_START/END)\nduration_second · device_id\ncampaign_id · date' } },

  // ── PCA 설정 ──
  { id: 'pw', type: 'table', position: { x: 0, y: 280 },
    data: { label: 'pca_weights', color: 'amber', subtitle: '설정 (1 row)',
      columns: 'w_attention_rate\nw_entrance_rate\nw_avg_attention\nmean_* · std_*\nvariance_explained' } },

  // ── View ──
  { id: 'ckg', type: 'table', position: { x: 200, y: 280 },
    data: { label: 'content_kpi_graded', color: 'green', subtitle: 'View · content_kpi + PCA',
      columns: 'content_id · title · content_group\ntotal_impressions · attention_rate_pct\nentrance_rate_pct · avg_attention_sec\nmale/female · age_17_under~60_plus\npca_score · performance_grade (A~F)' } },
  { id: 'pk', type: 'table', position: { x: 500, y: 280 },
    data: { label: 'player_kpi', color: 'green', subtitle: 'View · 재생 통계',
      columns: 'content_id · content_title\nplay_starts · play_ends\ntotal_duration_sec\nunique_devices' } },
];

/* ── Edges ── */

const blue = { stroke: '#93c5fd' };
const purple = { stroke: '#c084fc' };
const green = { stroke: '#86efac' };
const amber = { stroke: '#fbbf24' };

function mkEdge(
  id: string, source: string, target: string, label: string,
  color: { stroke: string }, dashed = false,
): Edge {
  return {
    id, source, target, label,
    type: 'smoothstep',
    style: { strokeWidth: 1.5, stroke: color.stroke, ...(dashed ? { strokeDasharray: '5 3' } : {}) },
    markerEnd: { type: MarkerType.ArrowClosed, color: color.stroke, width: 14, height: 14 },
    labelStyle: { fontSize: 8, fill: '#64748b', fontFamily: 'ui-monospace, monospace' },
    labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 },
    labelBgPadding: [3, 2] as [number, number],
  };
}

const edges: Edge[] = [
  mkEdge('e1', 'rcp', 'ckg', 'GROUP BY content_id', green),
  mkEdge('e2', 'pw', 'ckg', 'CROSS JOIN', amber, true),
  mkEdge('e3', 'rph', 'pk', 'GROUP BY content_id', purple),
];

/* ── Component ── */

export default function ErdDiagram() {
  return (
    <div className="border rounded-xl overflow-hidden bg-white" style={{ height: 520 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.12 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll
        zoomOnScroll={false}
        minZoom={0.4}
        maxZoom={1.5}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e2e8f0" />
      </ReactFlow>
    </div>
  );
}
