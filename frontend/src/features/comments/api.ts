import { apiClient } from '@/lib/api-client';
import type { CommentDto, Paginated } from './types';

export function getComments(
  taskId: string,
  page = 1,
): Promise<Paginated<CommentDto>> {
  return apiClient.get<Paginated<CommentDto>>(
    `/tasks/${taskId}/comments`,
    {
      params: { page, limit: 20 },
    },
  );
}

export function addComment(
  taskId: string,
  body: string,
): Promise<CommentDto> {
  return apiClient.post<CommentDto>(
    `/tasks/${taskId}/comments`,
    { body },
  );
}

export function deleteComment(id: string): Promise<void> {
  return apiClient.delete(`/comments/${id}`);
}
