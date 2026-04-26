import api from '@/shared/lib/axios';

export interface TableStatus {
  name: string;
  type: string;
  row_count: number;
  unique_contents: number;
  earliest?: string;
  latest?: string;
  updated_at?: string;
}

export interface DbStatus {
  tables: TableStatus[];
  views: TableStatus[];
  config: TableStatus[];
}

export async function getDbStatus(): Promise<DbStatus> {
  const { data } = await api.post<DbStatus>('/rpc/get_db_status');
  return data;
}
