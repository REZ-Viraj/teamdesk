'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import { useCurrentUser } from '@/features/auth/use-session';

import { addComment, deleteComment, getComments } from './api';
import { appendOptimisticComment, createOptimisticComment } from './optimistic';
import type { CommentDto, Paginated } from './types';

async function invalidateCommentQueries(
  queryClient: QueryClient,
  taskId: string,
) {
  await queryClient.invalidateQueries({
    queryKey: queryKeys.comments.task(taskId),
  });
}

export function useComments(taskId: string, page = 1) {
  return useQuery({
    queryKey: queryKeys.comments.list(taskId, page),
    queryFn: () => getComments(taskId, page),
    enabled: Boolean(taskId),
    placeholderData: keepPreviousData,
  });
}

export function useAddComment(taskId: string) {
  const queryClient = useQueryClient();
  const userQuery = useCurrentUser();

  return useMutation({
    mutationFn: (body: string) => addComment(taskId, body),

    onMutate: async (body) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.comments.task(taskId),
      });

      const queries = queryClient.getQueriesData<Paginated<CommentDto>>({
        queryKey: queryKeys.comments.task(taskId),
      });

      const snapshots = queries.map(([queryKey, data]) => ({
        queryKey,
        data,
      }));

      const currentUser = userQuery.data;

      if (!currentUser) {
        return { snapshots };
      }

      const optimisticComment = createOptimisticComment(taskId, body, {
        id: currentUser.id,
        fullName: currentUser.fullName,
      });

      queries.forEach(([queryKey, data]) => {
        if (!data) return;
        const isLastPage = data.meta.page === data.meta.totalPages;

        queryClient.setQueryData<Paginated<CommentDto>>(queryKey, {
          ...data,
          data: isLastPage
            ? appendOptimisticComment(data, optimisticComment).data
            : data.data,
          meta: {
            ...data.meta,
            total: data.meta.total + 1,
          },
        });
      });

      return { snapshots };
    },

    onError: (_error, _body, context) => {
      context?.snapshots.forEach(({ queryKey, data }) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSettled: () => invalidateCommentQueries(queryClient, taskId),
  });
}

export function useDeleteComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: () => invalidateCommentQueries(queryClient, taskId),
  });
}
