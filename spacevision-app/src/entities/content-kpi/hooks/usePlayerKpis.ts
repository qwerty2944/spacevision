import { useQuery } from '@tanstack/react-query';
import { getPlayerKpis } from '../api/getPlayerKpis';

export const usePlayerKpis = () =>
  useQuery({
    queryKey: ['player-kpis'],
    queryFn: getPlayerKpis,
    staleTime: 5 * 60 * 1000,
  });
