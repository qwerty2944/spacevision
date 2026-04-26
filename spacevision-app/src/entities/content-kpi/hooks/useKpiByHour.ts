import { useQuery } from '@tanstack/react-query';
import { getKpiByHour } from '../api/getKpiByHour';

export const useKpiByHour = () =>
  useQuery({
    queryKey: ['kpi-by-hour'],
    queryFn: getKpiByHour,
    staleTime: 5 * 60 * 1000,
  });
