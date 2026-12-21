'use client';

import { useQuery } from '@tanstack/react-query';

import { getTasks } from './api';
import type { TaskFilters } from './types';

export function useTasks(
  projectId: string,
  filters: TaskFilters = {},
) {
  return useQuery({
    queryKey: ['tasks', projectId, filters],
    queryFn: () => getTasks(projectId, filters),
    enabled: Boolean(projectId),
  });
}