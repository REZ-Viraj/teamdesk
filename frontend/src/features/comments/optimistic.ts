import type { CommentDto, Paginated } from './types';

const TEMP_COMMENT_PREFIX = 'temp-';

export function createOptimisticComment(
  taskId: string,
  body: string,
  author: CommentDto['author'],
): CommentDto {
  const now = new Date().toISOString();

  return {
    id: `${TEMP_COMMENT_PREFIX}${crypto.randomUUID()}`,
    taskId,
    body: body.trim(),
    author,
    createdAt: now,
    updatedAt: now,
  };
}

export function isOptimisticComment(comment: CommentDto): boolean {
  return comment.id.startsWith(TEMP_COMMENT_PREFIX);
}

export function appendOptimisticComment(
  comments: Paginated<CommentDto>,
  comment: CommentDto,
): Paginated<CommentDto> {
  return {
    ...comments,
    data: [...comments.data, comment],
    meta: {
      ...comments.meta,
      total: comments.meta.total + 1,
    },
  };
}
