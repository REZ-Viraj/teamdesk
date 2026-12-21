import { apiClient } from '@/lib/api-client';
import type { Paginated } from '@/lib/types';
import type { Task, TaskFilters } from './types';

export function getTasks(
  projectId: string,
  filters: TaskFilters = {},
): Promise<Paginated<Task>> {
  return apiClient.get<Paginated<Task>>(
    `/projects/${projectId}/tasks`,
    {
      params: filters,
    },
  );
}