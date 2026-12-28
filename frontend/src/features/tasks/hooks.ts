'use client';

import {
  keepPreviousData,
  useQuery,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import { getTasks } from './api';
import type { TaskFilters } from './types';

export function useTasks(
  projectId: string,
  filters: TaskFilters = {},
) {
  return useQuery({
    queryKey: queryKeys.tasks.list(projectId, filters),
    queryFn: () => getTasks(projectId, filters),
    enabled: Boolean(projectId),
    placeholderData: keepPreviousData,
  });
}
