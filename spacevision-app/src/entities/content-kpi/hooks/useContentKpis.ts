import { useQuery } from '@tanstack/react-query';
import { getContentKpis } from '../api/getContentKpis';

export const useContentKpis = () =>
  useQuery({
    queryKey: ['content-kpis'],
    queryFn: getContentKpis,
    staleTime: 5 * 60 * 1000,
  });
