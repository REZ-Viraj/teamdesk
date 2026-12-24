'use client';

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';

import {
  createTask,
  updateTask,
  deleteTask,
  type TaskMutationInput,
} from './mutations-api';

async function invalidateTaskListQueries(
  queryClient: QueryClient,
  projectId: string,
) {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: queryKeys.tasks.project(projectId),
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.dashboard,
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.projects.all,
    }),
  ]);
}

async function invalidateUpdatedTaskQueries(
  queryClient: QueryClient,
  projectId: string,
  taskId: string,
) {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: queryKeys.tasks.detail(taskId),
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.tasks.project(projectId),
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.dashboard,
    }),
  ]);
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TaskMutationInput) => createTask(projectId, data),

    onSuccess: async () => {
      await invalidateTaskListQueries(queryClient, projectId);
    },
  });
}

export function useUpdateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      data,
    }: {
      taskId: string;
      data: Partial<TaskMutationInput>;
    }) => updateTask(taskId, data),

    onSuccess: async (_updatedTask, variables) => {
      await invalidateUpdatedTaskQueries(
        queryClient,
        projectId,
        variables.taskId,
      );
    },
  });
}

export function useDeleteTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),

    onSuccess: async () => {
      await invalidateTaskListQueries(queryClient, projectId);
    },
  });
}
