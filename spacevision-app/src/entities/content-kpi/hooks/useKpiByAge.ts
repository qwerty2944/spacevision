import { useQuery } from '@tanstack/react-query';
import { getKpiByAge } from '../api/getKpiByAge';

export const useKpiByAge = () =>
  useQuery({
    queryKey: ['kpi-by-age'],
    queryFn: getKpiByAge,
    staleTime: 5 * 60 * 1000,
  });
