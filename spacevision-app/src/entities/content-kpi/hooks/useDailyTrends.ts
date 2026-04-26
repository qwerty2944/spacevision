import { useQuery } from '@tanstack/react-query';
import { getDailyTrends } from '../api/getDailyTrends';

export const useDailyTrends = () =>
  useQuery({
    queryKey: ['daily-trends'],
    queryFn: getDailyTrends,
    staleTime: 5 * 60 * 1000,
  });
