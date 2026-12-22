'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  addComment,
  deleteComment,
  getComments,
} from './api';

export function useComments(taskId: string, page = 1) {
  return useQuery({
    queryKey: ['comments', taskId, page],
    queryFn: () => getComments(taskId, page),
    enabled: Boolean(taskId),
  });
}

export function useAddComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: string) => addComment(taskId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['comments', taskId],
      });
    },
  });
}

export function useDeleteComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['comments', taskId],
      });
    },
  });
}
