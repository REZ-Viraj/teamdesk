
'use client';

import { useQuery } from '@tanstack/react-query';
import { getTask } from './api';

export function useTask(id: string) {
  return useQuery({
    queryKey: ['tasks', 'detail', id],
    queryFn: () => getTask(id),
    enabled: Boolean(id),
  });
}
