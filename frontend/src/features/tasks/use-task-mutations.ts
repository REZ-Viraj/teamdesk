'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { projectKeys } from '@/features/projects/hooks';
import {
  createTask,
  updateTask,
  deleteTask,
  type TaskMutationInput,
} from './mutations-api';

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TaskMutationInput) => createTask(projectId, data),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['tasks', projectId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.all,
        }),
      ]);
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
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['tasks', 'detail', variables.taskId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['tasks', projectId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
      ]);
    },
  });
}

export function useDeleteTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['tasks', projectId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.all,
        }),
      ]);
    },
  });
}
