import { useMemo } from 'react';
import { useContentKpis } from './useContentKpis';
import { useContentFilterStore } from '@/features/filtering-content/model/useContentFilterStore';

export const useFilteredContentKpis = () => {
  const query = useContentKpis();
  const selectedContentIds = useContentFilterStore((s) => s.selectedContentIds);

  const data = useMemo(() => {
    if (!query.data) return query.data;
    if (selectedContentIds.length === 0) return query.data;
    return query.data.filter((k) => selectedContentIds.includes(k.content_id));
  }, [query.data, selectedContentIds]);

  return { ...query, data };
};
