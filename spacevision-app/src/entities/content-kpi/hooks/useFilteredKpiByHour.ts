import { useMemo } from 'react';
import { useKpiByHour } from './useKpiByHour';
import { useContentFilterStore } from '@/features/filtering-content/model/useContentFilterStore';

export const useFilteredKpiByHour = () => {
  const query = useKpiByHour();
  const selectedContentIds = useContentFilterStore((s) => s.selectedContentIds);

  const data = useMemo(() => {
    if (!query.data) return query.data;
    if (selectedContentIds.length === 0) return query.data;
    return query.data.filter((k) => selectedContentIds.includes(k.content_id));
  }, [query.data, selectedContentIds]);

  return { ...query, data };
};
