import { useQuery } from '@tanstack/react-query';
import { getKpiDowHourByContent } from '../api/getKpiDowHourByContent';

export const useKpiDowHourByContent = () =>
  useQuery({
    queryKey: ['kpi-dow-hour-by-content'],
    queryFn: getKpiDowHourByContent,
    staleTime: 5 * 60 * 1000,
  });
