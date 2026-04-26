import { useMemo } from 'react';
import { usePlayerKpis } from './usePlayerKpis';
import { useContentFilterStore } from '@/features/filtering-content/model/useContentFilterStore';

export const useFilteredPlayerKpis = () => {
  const query = usePlayerKpis();
  const selectedContentIds = useContentFilterStore((s) => s.selectedContentIds);

  const data = useMemo(() => {
    if (!query.data) return query.data;
    if (selectedContentIds.length === 0) return query.data;
    return query.data.filter((p) => selectedContentIds.includes(p.content_id));
  }, [query.data, selectedContentIds]);

  return { ...query, data };
};
