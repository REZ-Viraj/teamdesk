'use client';

import type { CommentDto } from '../types';
import { formatRelativeTime } from '@/lib/format';
import { isOptimisticComment } from '../optimistic';

interface CommentItemProps {
  comment: CommentDto;
  canDelete: boolean;
  onDelete: (comment: CommentDto) => void;
}

export function CommentItem({
  comment,
  canDelete,
  onDelete,
}: CommentItemProps) {
  const isPending = isOptimisticComment(comment);

  const initials = comment.author.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const exactDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(comment.createdAt));

  return (
    <article
      className={`flex gap-3 py-4 transition-opacity ${
        isPending ? 'opacity-50' : ''
      }`}
      aria-busy={isPending}
    >
      <div
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold"
        aria-label={`${comment.author.fullName} avatar`}
      >
        {initials}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">
            {comment.author.fullName}
          </span>

          {!isPending && (
            <time
              dateTime={comment.createdAt}
              title={exactDate}
              className="text-xs text-muted-foreground"
            >
              {formatRelativeTime(comment.createdAt)}
            </time>
          )}

          {isPending && (
            <span className="text-xs text-muted-foreground" role="status">
              Sending...
            </span>
          )}

          {canDelete && !isPending && (
            <button
              type="button"
              aria-label="Delete comment"
              onClick={() => onDelete(comment)}
              className="ml-auto text-xs text-muted-foreground hover:text-destructive"
            >
              Delete
            </button>
          )}
        </div>

        <p className="mt-2 whitespace-pre-wrap break-words text-sm">
          {comment.body}
        </p>
      </div>
    </article>
  );
}
