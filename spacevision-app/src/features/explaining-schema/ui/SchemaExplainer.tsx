'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  getSampleContentPerformance,
  getSamplePlayerHistory,
  getContentKpiGraded,
  getDailyTrendSample,
  getPlayerKpiAll,
  getPcaWeights,
} from '@/entities/content-kpi/api/getSampleData';
import dynamic from 'next/dynamic';
import Spinner from '@/shared/ui/Spinner';

const ErdDiagram = dynamic(() => import('./ErdDiagram'), {
  ssr: false,
  loading: () => <div className="border rounded-xl bg-white h-[520px] flex items-center justify-center"><Spinner /></div>,
});

/* ─── 작은 유틸 ─── */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xl font-bold text-gray-900 mt-10 mb-2">{children}</h2>;
}
function Desc({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-gray-600 mb-4 leading-relaxed">{children}</p>;
}
function CodeBlock({ code, language = 'tsx' }: { code: string; language?: 'tsx' | 'sql' | 'json' }) {
  // prism-react-renderer is dynamically imported for syntax highlighting
  const { Highlight, themes } = require('prism-react-renderer');
  return (
    <Highlight theme={themes.nightOwl} code={code.trim()} language={language}>
      {({ style, tokens, getLineProps, getTokenProps }: {
        style: React.CSSProperties;
        tokens: { types: string[]; content: string; empty?: boolean }[][];
        getLineProps: (input: { line: { types: string[]; content: string }[]; key: number }) => Record<string, unknown>;
        getTokenProps: (input: { token: { types: string[]; content: string }; key: number }) => Record<string, unknown>;
      }) => (
        <pre className="text-xs rounded-lg p-4 overflow-x-auto mb-4 leading-relaxed" style={style}>
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line, key: i })}>
              <span className="inline-block w-8 text-right mr-3 select-none opacity-30 text-[10px]">{i + 1}</span>
              {line.map((token, k) => (
                <span key={k} {...getTokenProps({ token, key: k })} />
              ))}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}
function DataTable({ rows, highlight }: { rows: Record<string, unknown>[]; highlight?: string[] }) {
  if (!rows.length) return <p className="text-gray-400 text-sm">데이터 없음</p>;
  const cols = Object.keys(rows[0]);
  return (
    <div className="overflow-x-auto border rounded-lg mb-6">
      <table className="min-w-full text-xs">
        <thead>
          <tr className="bg-gray-50 border-b">
            {cols.map((c) => (
              <th
                key={c}
                className={`px-3 py-2 text-left font-semibold whitespace-nowrap ${
                  highlight?.includes(c) ? 'text-blue-700 bg-blue-50' : 'text-gray-600'
                }`}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b hover:bg-gray-50">
              {cols.map((c) => (
                <td key={c} className="px-3 py-1.5 whitespace-nowrap max-w-[220px] truncate text-gray-800">
                  {row[c] == null ? <span className="text-gray-300">null</span> : String(row[c])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── 탭 정의 ─── */
const TABS = [
  { key: 'overview', label: '개요' },
  { key: 'raw-cp', label: 'raw_content_performance' },
  { key: 'raw-ph', label: 'raw_player_history' },
  { key: 'kpi-views', label: 'View & Edge Function' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

export default function SchemaExplainer() {
  const [tab, setTab] = useState<TabKey>('overview');

  const cpSample = useQuery({ queryKey: ['sample-cp'], queryFn: getSampleContentPerformance });
  const phSample = useQuery({ queryKey: ['sample-ph'], queryFn: getSamplePlayerHistory });
  const kpiGraded = useQuery({ queryKey: ['kpi-graded-all'], queryFn: getContentKpiGraded });
  const dailySample = useQuery({ queryKey: ['daily-sample'], queryFn: getDailyTrendSample });
  const playerKpi = useQuery({ queryKey: ['player-kpi-all'], queryFn: getPlayerKpiAll });
  const pcaWeights = useQuery({ queryKey: ['pca-weights'], queryFn: getPcaWeights });

  return (
    <div>
      {/* 탭 바 */}
      <div className="flex gap-1 border-b mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              tab === t.key
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ───── 개요 ───── */}
      {tab === 'overview' && (
        <div>
          <SectionTitle>DB 아키텍처 개요</SectionTitle>
          <Desc>
            이 프로젝트의 데이터베이스는 Supabase(PostgreSQL) 위에 구축되었습니다.
            CSV 원본 데이터를 Edge Function으로 정제·적재한 뒤,
            <strong>인덱스 + View 9개</strong>와 <strong>PCA 등급 시스템</strong>으로
            KPI를 실시간 집계하는 구조입니다.
          </Desc>

          <div className="bg-white border rounded-xl p-6 mb-6">
            <h3 className="font-bold text-gray-900 mb-4">데이터 파이프라인</h3>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-3 text-sm">
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-center">
                <p className="font-bold text-amber-800">CSV 파일 2개</p>
                <p className="text-xs text-amber-600">content_performance.csv</p>
                <p className="text-xs text-amber-600">player_history.csv</p>
              </div>
              <span className="text-gray-400 text-xl hidden md:block">&rarr;</span>
              <span className="text-gray-400 text-xl md:hidden">&darr;</span>
              <div className="bg-purple-50 border border-purple-200 rounded-lg px-4 py-3 text-center">
                <p className="font-bold text-purple-800">Edge Function</p>
                <p className="text-xs text-purple-600">ingest-csv</p>
                <p className="text-xs text-purple-600">CSV 파싱 &rarr; 정제 &rarr; 배치 INSERT</p>
              </div>
              <span className="text-gray-400 text-xl hidden md:block">&rarr;</span>
              <span className="text-gray-400 text-xl md:hidden">&darr;</span>
              <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-center">
                <p className="font-bold text-blue-800">Raw 테이블</p>
                <p className="text-xs text-blue-600">raw_content_performance (319K)</p>
                <p className="text-xs text-blue-600">raw_player_history (257K)</p>
              </div>
              <span className="text-gray-400 text-xl hidden md:block">&rarr;</span>
              <span className="text-gray-400 text-xl md:hidden">&darr;</span>
              <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-center">
                <p className="font-bold text-green-800">View + PCA</p>
                <p className="text-xs text-green-600">content_kpi &middot; daily_trend &middot; player_kpi</p>
                <p className="text-xs text-green-600">kpi_by_dow &middot; kpi_by_hour &middot; kpi_by_age</p>
                <p className="text-xs text-green-600">kpi_dow_hour &middot; content_kpi_graded (PCA 등급)</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border rounded-lg p-4">
              <p className="text-2xl font-bold text-blue-600">319,000</p>
              <p className="text-sm text-gray-500">콘텐츠 성과 레코드</p>
            </div>
            <div className="bg-white border rounded-lg p-4">
              <p className="text-2xl font-bold text-purple-600">257,605</p>
              <p className="text-sm text-gray-500">플레이어 이력 레코드</p>
            </div>
            <div className="bg-white border rounded-lg p-4">
              <p className="text-2xl font-bold text-green-600">16</p>
              <p className="text-sm text-gray-500">고유 콘텐츠 ID</p>
            </div>
          </div>

          <SectionTitle>Persistent Layer 선정 이유</SectionTitle>
          <Desc>
            Persistent Layer로 <strong>Supabase (PostgreSQL)</strong>를 선택한 이유는 다음과 같습니다.
          </Desc>
          <div className="space-y-3 mb-6">
            <div className="bg-white border rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">1. Raw 테이블 + View 구조로 물리 테이블 최소화</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                319K 행 수준에서는 Materialized View 없이 인덱스 + View만으로 실시간 집계가 충분합니다.
                물리 테이블은 raw 2개 + 설정 1개(pca_weights)뿐이고, 나머지 9개 View는 저장된 쿼리이므로
                REFRESH 없이 항상 최신 데이터를 반환합니다.
              </p>
            </div>
            <div className="bg-white border rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">2. Supabase REST API = 프론트엔드 직접 연결</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                별도 백엔드 서버 없이 Supabase의 자동 생성 REST API로 View를 바로 조회합니다.
                View 이름이 곧 API 엔드포인트가 되므로, DB 스키마 변경만으로 API가 자동 반영됩니다.
              </p>
            </div>
            <div className="bg-white border rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">3. Edge Function으로 CSV 정제·적재</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                CSV 업로드 시 Edge Function(ingest-csv)이 파싱·정제·배치 INSERT를 처리합니다.
                서버리스 환경에서 대용량 CSV도 스트리밍 파싱으로 안정적으로 적재됩니다.
              </p>
            </div>
            <div className="bg-white border rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">4. PCA 가중치만 별도 테이블로 분리</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Power Iteration으로 산출한 PC1 고유벡터와 표준화 파라미터는 pca_weights 테이블(1행)에 저장합니다.
                View(content_kpi_graded)가 이 값을 CROSS JOIN으로 참조하여 실시간 PCA 점수·등급을 산출합니다.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* ───── raw_content_performance ───── */}
      {tab === 'raw-cp' && (
        <div>
          <SectionTitle>raw_content_performance</SectionTitle>
          <Desc>
            광고 콘텐츠가 디스플레이에 재생될 때마다 기록되는 <strong>노출(impression) 로그</strong>입니다.
            각 행은 &quot;특정 콘텐츠가 특정 오디언스에게 몇 초간 주목을 받았는지&quot;를 나타냅니다.
            원본 CSV 320,000행 중 319,000행이 적재되었습니다.
            나머지 1,000행은 <code className="bg-gray-100 px-1 rounded text-xs">content_id</code>가
            비어있거나 50자를 초과(제목이 ID 컬럼에 잘못 들어간 경우)하거나,
            <code className="bg-gray-100 px-1 rounded text-xs">play_at</code> 시각이
            누락된 행으로, Edge Function의 정제 단계에서 제외되었습니다.
          </Desc>

          <CodeBlock code={`// raw_content_performance — 319K rows
type RawContentPerformance = {
  id:             number;       // auto-increment PK
  content_id:     string;       // 콘텐츠 고유 ID
  title:          string;       // 콘텐츠 제목
  audience_id:    string;       // 오디언스(시청자) 식별자
  age:            string;       // '17-' | '18-29' | '30-39' | '40-49' | '50-59' | '60+'
  gender:         string;       // 'male' | 'female'
  play_at:        Date;         // 재생 시각
  attention_sec:  number;       // 주목 시간(초)
  is_attention:   boolean;      // 주목 여부 (0.5초 이상 응시)
  is_entrance:    boolean;      // 매장 방문 여부
  content_group:  string;       // 콘텐츠 그룹명
};

// 인덱스: View 실시간 집계 최적화
const indexes = [
  "idx_rcp_content_id   → (content_id)",
  "idx_rcp_play_at      → (play_at)",
  "idx_rcp_content_play → (content_id, play_at)",
  "idx_rcp_content_age  → (content_id, age)",
];`} />

          <h3 className="font-semibold text-gray-800 mb-2">컬럼 해설</h3>
          <div className="overflow-x-auto border rounded-lg mb-6">
            <table className="min-w-full text-sm">
              <thead><tr className="bg-gray-50 border-b">
                <th className="px-4 py-2 text-left font-semibold text-gray-600">컬럼</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">타입</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">설명</th>
              </tr></thead>
              <tbody className="text-gray-700">
                {[
                  ['content_id', 'TEXT', '콘텐츠 고유 식별자 (예: sukiyaki_video, steak_video_0729)'],
                  ['title', 'TEXT', '콘텐츠 제목 (일본어/영어 병기)'],
                  ['audience_id', 'TEXT', '해당 노출을 본 오디언스의 익명 ID'],
                  ['age', 'TEXT', '추정 연령대. null인 경우 감지 불가'],
                  ['gender', 'TEXT', '추정 성별 (male/female). null인 경우 감지 불가'],
                  ['play_at', 'TIMESTAMPTZ', '콘텐츠가 재생된 정확한 시각'],
                  ['attention_sec', 'FLOAT8', '해당 노출에서 오디언스가 화면을 응시한 시간(초)'],
                  ['is_attention', 'BOOLEAN', 'attention_sec >= 0.5 이상이면 true'],
                  ['is_entrance', 'BOOLEAN', '노출 후 매장에 실제로 방문했는지 여부'],
                  ['content_group', 'TEXT', '콘텐츠를 묶는 상위 그룹명'],
                ].map(([col, type, desc]) => (
                  <tr key={col} className="border-b">
                    <td className="px-4 py-2 font-mono text-blue-700 text-xs">{col}</td>
                    <td className="px-4 py-2 text-xs">{type}</td>
                    <td className="px-4 py-2 text-xs">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="font-semibold text-gray-800 mb-2">샘플 데이터 (10행)</h3>
          {cpSample.isLoading ? <Spinner /> : (
            <DataTable
              rows={cpSample.data ?? []}
              highlight={['content_id', 'attention_sec', 'is_attention', 'is_entrance']}
            />
          )}
        </div>
      )}

      {/* ───── raw_player_history ───── */}
      {tab === 'raw-ph' && (
        <div>
          <SectionTitle>raw_player_history</SectionTitle>
          <Desc>
            디지털 사이니지 플레이어에서 발생하는 <strong>재생 이벤트 로그</strong>입니다.
            콘텐츠 재생 시작(PLAY_START)과 종료(PLAY_END) 이벤트가 쌍으로 기록됩니다.
            257,605행이 적재되었습니다 (BOM 제거 처리됨).
          </Desc>

          <CodeBlock code={`// raw_player_history — 257K rows
type RawPlayerHistory = {
  id:                   number;     // auto-increment PK
  campaign_id:          string;     // 캠페인 ID
  date:                 Date;       // 이벤트 발생 시각
  action:               "PLAY_START" | "PLAY_END";  // 재생 시작/종료
  campaign_session_id:  string;     // 캠페인 세션 ID
  content_id:           string;     // 콘텐츠 ID (content_performance와 조인 키)
  content_session_id:   string;     // 콘텐츠 재생 세션 ID
  content_title:        string;     // 콘텐츠 제목
  device_id:            string;     // 디바이스(플레이어) 고유 ID
  duration_second:      number;     // 재생 시간(초)
  content_duration:     number;     // 콘텐츠 원래 길이(초)
  elapsed_second:       number;     // 경과 시간(초)
  // ... 기타 메타데이터 (pricing_rule, content_selection 등)
};`} />

          <h3 className="font-semibold text-gray-800 mb-2">주요 컬럼 해설</h3>
          <div className="overflow-x-auto border rounded-lg mb-6">
            <table className="min-w-full text-sm">
              <thead><tr className="bg-gray-50 border-b">
                <th className="px-4 py-2 text-left font-semibold text-gray-600">컬럼</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">설명</th>
              </tr></thead>
              <tbody className="text-gray-700">
                {[
                  ['action', 'PLAY_START: 재생 시작 / PLAY_END: 재생 종료. 이 쌍으로 한 번의 재생을 추적'],
                  ['content_id', '콘텐츠 ID. raw_content_performance와 동일한 키로 조인 가능'],
                  ['duration_second', 'PLAY_END 시점에 기록되는 실제 재생 시간(초)'],
                  ['content_duration', '콘텐츠 원본의 전체 길이(초)'],
                  ['device_id', '디지털 사이니지 장치 식별자'],
                  ['campaign_id', '해당 콘텐츠가 속한 광고 캠페인'],
                  ['pricing_rule', '과금 규칙 (OWNER_SLOT 등)'],
                  ['content_selection', '콘텐츠 선택 알고리즘 (ROUND_ROBIN 등)'],
                ].map(([col, desc]) => (
                  <tr key={col} className="border-b">
                    <td className="px-4 py-2 font-mono text-purple-700 text-xs">{col}</td>
                    <td className="px-4 py-2 text-xs">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="font-semibold text-gray-800 mb-2">샘플 데이터 (10행)</h3>
          {phSample.isLoading ? <Spinner /> : (
            <DataTable
              rows={phSample.data ?? []}
              highlight={['content_id', 'action', 'duration_second']}
            />
          )}
        </div>
      )}

      {/* ───── View & Edge Function ───── */}
      {tab === 'kpi-views' && (
        <div>
          <SectionTitle>데이터 흐름</SectionTitle>
          <Desc>
            Raw 테이블에 인덱스를 걸어 두고, View가 실시간으로 집계합니다.
            View는 물리 테이블이 아닌 저장된 쿼리이므로 별도 REFRESH 없이 항상 최신 데이터를 반환합니다.
          </Desc>

          <ErdDiagram />

          <SectionTitle>View 정의 (TypeScript 의사코드)</SectionTitle>
          <Desc>
            대시보드의 각 차트가 사용하는 View입니다.
            모두 raw 테이블에 <code className="bg-gray-100 px-1 rounded text-xs">GROUP BY</code>로 실시간 집계합니다.
            아래 TypeScript 의사코드로 각 View가 어떤 데이터를 집계하는지 확인할 수 있습니다.
          </Desc>

          <h3 className="font-semibold text-gray-800 mb-2">content_kpi — 콘텐츠별 종합 KPI</h3>
          <CodeBlock code={`// raw_content_performance (319K rows) → 콘텐츠 16개로 집계
const contentKpi = rawContentPerformance
  .groupBy("content_id")
  .select({
    content_id, title, content_group,
    total_impressions:    count(),
    total_attention_sec:  sum("attention_sec"),
    attention_rate_pct:   avg("is_attention") * 100,  // 주목률 %
    entrance_rate_pct:    avg("is_entrance") * 100,   // 방문률 %
    avg_attention_sec:    avg("attention_sec"),
    male_count:           countWhere("gender = 'male'"),
    female_count:         countWhere("gender = 'female'"),
    age_17_under:         countWhere("age = '17-'"),
    age_18_29:            countWhere("age = '18-29'"),
    // ... age_30_39, age_40_49, age_50_59, age_60_plus
  });`} />

          <h3 className="font-semibold text-gray-800 mb-2">daily_trend — 일간 추이</h3>
          <CodeBlock code={`// 콘텐츠 × 날짜별 집계 → 라인 차트용
const dailyTrend = rawContentPerformance
  .groupBy("content_id", "date(play_at)")  // KST 기준
  .select({
    content_id, title,
    play_date:            date(play_at),
    impressions:          count(),
    attention_rate_pct:   avg("is_attention") * 100,
    entrance_rate_pct:    avg("is_entrance") * 100,
    avg_attention_sec:    avg("attention_sec"),
  });`} />

          <h3 className="font-semibold text-gray-800 mb-2">player_kpi — 플레이어 재생 통계</h3>
          <CodeBlock code={`// raw_player_history (257K rows) → 콘텐츠별 재생 집계
const playerKpi = rawPlayerHistory
  .groupBy("content_id")
  .select({
    content_id, content_title,
    play_starts:          countWhere("action = 'PLAY_START'"),
    play_ends:            countWhere("action = 'PLAY_END'"),
    total_duration_sec:   sumWhere("duration_second", "action = 'PLAY_END'"),
    unique_devices:       countDistinct("device_id"),
  });`} />

          <h3 className="font-semibold text-gray-800 mb-2">기타 View</h3>
          <CodeBlock code={`// 요일별 · 시간대별 · 연령대별 분석 (모두 raw_content_performance 기준)
const kpiByDow  = rcp.groupBy("content_id", "dayOfWeek(play_at)");   // 요일별
const kpiByHour = rcp.groupBy("content_id", "hour(play_at)");       // 시간대별
const kpiByAge  = rcp.groupBy("content_id", "age");                 // 연령대별

// 히트맵용 교차 집계
const kpiDowHour          = rcp.groupBy("dayOfWeek", "hour");                    // 전체
const kpiDowHourByContent = rcp.groupBy("content_id", "dayOfWeek", "hour");      // 콘텐츠별`} />

          <SectionTitle>content_kpi_graded — PCA 점수 + 등급</SectionTitle>
          <Desc>
            content_kpi View(위 표 1번)와 pca_weights 설정을 결합하여
            PCA 점수와 A~F 등급을 실시간으로 산출하는 최종 View입니다.
            노출 100건 미만인 콘텐츠는 이상치(outlier)로 분류되어 등급이 부여되지 않습니다.
          </Desc>
          <CodeBlock code={`// content_kpi(319K → 16행 집계) × pca_weights → 점수 산출
const scored = contentKpi.map((k) => {
  const pw = pcaWeights;  // 가중치 1행

  // PCA 점수 = w₁·z(주목률) + w₂·z(방문률) + w₃·z(평균주목시간)
  const pcaScore =
      pw.w_attention_rate * (k.attention_rate_pct - pw.mean_attention_rate) / pw.std_attention_rate
    + pw.w_entrance_rate  * (k.entrance_rate_pct  - pw.mean_entrance_rate) / pw.std_entrance_rate
    + pw.w_avg_attention  * (k.avg_attention_sec  - pw.mean_avg_attention) / pw.std_avg_attention;

  return { ...k, isOutlier: k.total_impressions < 100, pcaScore };
});

// NTILE(5)로 등급 부여: 1→A, 2→B, 3→C, 4→D, 5→F
const GRADE_MAP = { 1: "A", 2: "B", 3: "C", 4: "D", 5: "F" };`} />

          <h3 className="font-semibold text-gray-800 mb-2">content_kpi_graded 전체 데이터 (16개 콘텐츠)</h3>
          {kpiGraded.isLoading ? <Spinner /> : (
            <DataTable
              rows={(kpiGraded.data ?? []).map((r: Record<string, unknown>) => ({
                content_id: r.content_id,
                title: r.title,
                group: r.content_group,
                impressions: r.total_impressions,
                'attention%': r.attention_rate_pct,
                'entrance%': r.entrance_rate_pct,
                avg_attn: r.avg_attention_sec,
                pca_score: r.pca_score,
                grade: r.performance_grade,
                outlier: r.is_outlier,
                male: r.male_count,
                female: r.female_count,
              }))}
              highlight={['grade', 'pca_score', 'attention%', 'entrance%']}
            />
          )}

          <SectionTitle>pca_weights — PCA 계산 로직</SectionTitle>
          <Desc>
            CSV 적재 후 <code className="bg-gray-100 px-1 rounded text-xs">refresh_all_kpis()</code>가
            <code className="bg-gray-100 px-1 rounded text-xs">compute_pca_weights()</code>를 호출해
            Power Iteration으로 PC1 고유벡터(가중치)를 산출합니다.
            View는 실시간 집계이므로 별도 갱신이 필요 없고, PCA 가중치만 갱신됩니다.
          </Desc>

          <h3 className="font-semibold text-gray-800 mb-2">compute_pca_weights() — Power Iteration 알고리즘</h3>
          <CodeBlock code={`// 1) content_kpi에서 3개 KPI 추출
const kpis = contentKpi.map((k) => [
  k.attention_rate_pct,   // 주목률 (%)
  k.entrance_rate_pct,    // 방문률 (%)
  k.avg_attention_sec,    // 평균 주목 시간 (초)
]);

// 2) Z-score 표준화: z(x) = (x − μ) / σ
const mean = kpis.reduce(colMean);   // [μ₁, μ₂, μ₃]
const std  = kpis.reduce(colStd);    // [σ₁, σ₂, σ₃]
const Z    = kpis.map((row) => row.map((x, i) => (x - mean[i]) / std[i]));

// 3) 공분산 행렬 (3×3)
const covMatrix = matMul(transpose(Z), Z).map((row) => row.map((v) => v / Z.length));

// 4) Power Iteration → PC1 고유벡터 (100회 반복)
let eigenvector = [1, 1, 1];  // 초기값
for (let i = 0; i < 100; i++) {
  eigenvector = normalize(matVecMul(covMatrix, eigenvector));
}
// 부호 보정: 가장 큰 절대값 요소가 양수가 되도록
if (eigenvector[maxAbsIndex] < 0) eigenvector = eigenvector.map((v) => -v);

// 5) 분산 설명력 = 고유값 / trace(covMatrix) × 100
const eigenvalue = dot(matVecMul(covMatrix, eigenvector), eigenvector);
const varianceExplained = (eigenvalue / trace(covMatrix)) * 100;

// 6) pca_weights 테이블에 저장 (1행)
await upsert("pca_weights", {
  w_attention_rate: eigenvector[0],
  w_entrance_rate:  eigenvector[1],
  w_avg_attention:  eigenvector[2],
  mean_attention_rate: mean[0], std_attention_rate: std[0],
  mean_entrance_rate:  mean[1], std_entrance_rate:  std[1],
  mean_avg_attention:  mean[2], std_avg_attention:  std[2],
  variance_explained: varianceExplained,
});`} />

          <h3 className="font-semibold text-gray-800 mb-2">현재 저장된 pca_weights 값</h3>
          {pcaWeights.isLoading ? <Spinner /> : (() => {
            const w = (pcaWeights.data as Record<string, unknown>[])?.[0];
            if (!w) return <p className="text-gray-400 text-sm">데이터 없음</p>;
            return (
              <>
                <CodeBlock code={`// pca_weights 테이블 (1행) — 현재 저장 값
const pcaWeights = {
  // PC1 고유벡터 (가중치)
  w_attention_rate: ${Number(w.w_attention_rate).toFixed(6)},  // 주목률 가중치
  w_entrance_rate:  ${Number(w.w_entrance_rate).toFixed(6)},  // 방문률 가중치
  w_avg_attention:  ${Number(w.w_avg_attention).toFixed(6)},  // 평균주목시간 가중치

  // 표준화 파라미터 (Z-score용)
  mean_attention_rate: ${Number(w.mean_attention_rate).toFixed(4)},  std_attention_rate: ${Number(w.std_attention_rate).toFixed(6)},
  mean_entrance_rate:  ${Number(w.mean_entrance_rate).toFixed(4)},  std_entrance_rate:  ${Number(w.std_entrance_rate).toFixed(6)},
  mean_avg_attention:  ${Number(w.mean_avg_attention).toFixed(4)},  std_avg_attention:  ${Number(w.std_avg_attention).toFixed(6)},

  variance_explained: ${Number(w.variance_explained).toFixed(2)},  // 분산 설명력 (%)
};`} />
              </>
            );
          })()}

          <SectionTitle>샘플 데이터</SectionTitle>

          <h3 className="font-semibold text-gray-800 mb-2">daily_trend (일간 추이)</h3>
          {dailySample.isLoading ? <Spinner /> : (
            <DataTable rows={dailySample.data ?? []} highlight={['content_id', 'play_date']} />
          )}

          <h3 className="font-semibold text-gray-800 mb-2 mt-6">player_kpi (플레이어 재생 통계)</h3>
          {playerKpi.isLoading ? <Spinner /> : (
            <DataTable rows={playerKpi.data ?? []} highlight={['play_starts', 'play_ends', 'total_duration_sec']} />
          )}
        </div>
      )}
    </div>
  );
}
