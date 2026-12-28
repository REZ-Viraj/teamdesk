'use client';

import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { queryKeys } from '@/lib/query-keys';
import type { Paginated } from '@/lib/types';

import { changeTaskStatus } from './mutations-api';
import type { Task } from './types';

interface ChangeTaskStatusInput {
  taskId: string;
  status: Task['status'];
}

interface ChangeTaskStatusContext {
  previousTaskLists: Array<[QueryKey, Paginated<Task> | undefined]>;
  previousTaskDetail: Task | undefined;
}

export function useChangeTaskStatus(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation<
    Task,
    Error,
    ChangeTaskStatusInput,
    ChangeTaskStatusContext
  >({
    mutationFn: ({ taskId, status }) => changeTaskStatus(taskId, status),

    onMutate: async ({ taskId, status }) => {
      const taskListKey = queryKeys.tasks.project(projectId);
      const taskDetailKey = queryKeys.tasks.detail(taskId);

      // Stop ongoing requests from overwriting the optimistic update.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: taskListKey }),
        queryClient.cancelQueries({ queryKey: taskDetailKey }),
      ]);

      // Take snapshots before changing the cache.
      const previousTaskLists = queryClient.getQueriesData<Paginated<Task>>({
        queryKey: taskListKey,
      });

      const previousTaskDetail = queryClient.getQueryData<Task>(taskDetailKey);

      // Optimistically update every cached list for this project.
      queryClient.setQueriesData<Paginated<Task>>(
        { queryKey: taskListKey },
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            data: oldData.data.map((task) =>
              task.id === taskId ? { ...task, status } : task,
            ),
          };
        },
      );

      // Optimistically update the task details cache.
      if (previousTaskDetail) {
        queryClient.setQueryData<Task>(taskDetailKey, {
          ...previousTaskDetail,
          status,
        });
      }

      return {
        previousTaskLists,
        previousTaskDetail,
      };
    },

    onError: (_error, variables, context) => {
      if (context) {
        // Restore every cached task-list snapshot.
        context.previousTaskLists.forEach(([queryKey, previousData]) => {
          queryClient.setQueryData<Paginated<Task>>(queryKey, previousData);
        });

        // Restore the task details snapshot.
        if (context.previousTaskDetail) {
          queryClient.setQueryData<Task>(
            queryKeys.tasks.detail(variables.taskId),
            context.previousTaskDetail,
          );
        }
      }

      toast.error("Couldn't update status. Reverted.");
    },

    onSettled: async (_data, _error, variables) => {
      // Refetch the authoritative server state.
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.tasks.detail(variables.taskId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.tasks.project(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.dashboard,
        }),
      ]);
    },
  });
}
