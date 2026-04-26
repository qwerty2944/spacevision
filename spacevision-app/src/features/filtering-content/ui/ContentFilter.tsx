'use client';

import { useContentKpis } from '@/entities/content-kpi';
import { useContentFilterStore } from '../model/useContentFilterStore';

export default function ContentFilter() {
  const { data: kpis } = useContentKpis();
  const { selectedContentIds, toggle, reset } = useContentFilterStore();

  if (!kpis?.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={reset}
        className={`px-3 py-1 text-xs rounded-full border transition-colors ${
          selectedContentIds.length === 0
            ? 'bg-primary text-primary-foreground border-primary'
            : 'bg-background text-muted-foreground border-border hover:border-primary'
        }`}
      >
        전체
      </button>
      {kpis.map((k) => (
        <button
          key={k.content_id}
          onClick={() => toggle(k.content_id)}
          className={`px-3 py-1 text-xs rounded-full border transition-colors ${
            selectedContentIds.includes(k.content_id)
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-background text-muted-foreground border-border hover:border-primary'
          }`}
        >
          {(k.title ?? k.content_id).slice(0, 15)}
        </button>
      ))}
    </div>
  );
}
