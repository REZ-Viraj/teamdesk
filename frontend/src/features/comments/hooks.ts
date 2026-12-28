'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import {
  addComment,
  deleteComment,
  getComments,
} from './api';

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

  return useMutation({
    mutationFn: (body: string) => addComment(taskId, body),
    onSuccess: () => invalidateCommentQueries(queryClient, taskId),
  });
}

export function useDeleteComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: () => invalidateCommentQueries(queryClient, taskId),
  });
}
