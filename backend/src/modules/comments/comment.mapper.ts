import { Prisma } from '@prisma/client';
import { CommentDto } from './dto/comment.dto';

export const COMMENT_INCLUDE = {
  author: {
    select: {
      id: true,
      fullName: true,
    },
  },
} satisfies Prisma.CommentInclude;

export type CommentWithRelations = Prisma.CommentGetPayload<{
  include: typeof COMMENT_INCLUDE;
}>;

export function mapCommentToDto(comment: CommentWithRelations): CommentDto {
  return {
    id: comment.id,
    taskId: comment.taskId,
    body: comment.body,
    author: {
      id: comment.author.id,
      fullName: comment.author.fullName,
    },
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
  };
}
