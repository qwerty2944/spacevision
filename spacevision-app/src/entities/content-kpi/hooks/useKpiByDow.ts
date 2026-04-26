import { useQuery } from '@tanstack/react-query';
import { getKpiByDow } from '../api/getKpiByDow';

export const useKpiByDow = () =>
  useQuery({
    queryKey: ['kpi-by-dow'],
    queryFn: getKpiByDow,
    staleTime: 5 * 60 * 1000,
  });
