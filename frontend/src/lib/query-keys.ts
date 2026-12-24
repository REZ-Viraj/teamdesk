import type { ProjectListParams } from '@/features/projects/types';
import type { TaskFilters } from '@/features/tasks/types';
import type { UserFilters } from '@/features/users/types';

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },

  dashboard: ['dashboard'] as const,

  projects: {
    all: ['projects'] as const,
    list: (filters: ProjectListParams) =>
      ['projects', 'list', filters] as const,
    detail: (id: string) =>
      ['projects', 'detail', id] as const,
  },

  tasks: {
    all: ['tasks'] as const,
    project: (projectId: string) =>
      ['tasks', 'list', projectId] as const,
    list: (projectId: string, filters: TaskFilters) =>
      ['tasks', 'list', projectId, filters] as const,
    detail: (id: string) =>
      ['tasks', 'detail', id] as const,
  },

  comments: {
    task: (taskId: string) =>
      ['comments', taskId] as const,
    list: (taskId: string, page: number) =>
      ['comments', taskId, page] as const,
  },

  users: {
    list: (filters: UserFilters) =>
      ['users', 'list', filters] as const,
    detail: (id: string) =>
      ['users', 'detail', id] as const,
  },
} as const;
