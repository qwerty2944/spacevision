import { useQuery } from '@tanstack/react-query';
import { getKpiDowHour } from '../api/getKpiDowHour';

export const useKpiDowHour = () =>
  useQuery({
    queryKey: ['kpi-dow-hour'],
    queryFn: getKpiDowHour,
    staleTime: 5 * 60 * 1000,
  });
