import type { CurrentUser } from '@/features/auth/types';
import type { CommentDto } from './types';

export function canDeleteComment(
  user: CurrentUser | null | undefined,
  comment: CommentDto,
  isArchived: boolean,
): boolean {
  if (!user || isArchived) return false;

  return user.role === 'ADMIN' || user.id === comment.author.id;
}