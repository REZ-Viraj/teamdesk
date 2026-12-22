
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

export function getTask(id: string): Promise<Task> {
  return apiClient.get<Task>(`/tasks/${id}`);
}
