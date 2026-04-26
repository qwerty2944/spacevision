import { useQuery } from '@tanstack/react-query';
import { getDbStatus } from '../api/getDbStatus';

export const useDbStatus = () =>
  useQuery({
    queryKey: ['db-status'],
    queryFn: getDbStatus,
    staleTime: 30 * 1000,
  });
