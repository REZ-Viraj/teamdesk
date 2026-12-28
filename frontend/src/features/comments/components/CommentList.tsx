'use client';

import type { CommentDto } from '../types';
import { CommentItem } from './CommentItem';
import { Pagination } from '@/components/shared/Pagination';

interface CommentListProps {
  comments: CommentDto[];
  page: number;
  totalPages: number;
  total: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  canDelete: (comment: CommentDto) => boolean;
  onDelete: (comment: CommentDto) => void;
}

export function CommentList({
  comments,
  page,
  totalPages,
  total,
  isFetching,
  onPageChange,
  canDelete,
  onDelete,
}: CommentListProps) {
  if (total === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No comments yet
      </p>
    );
  }

  return (
    <div
      aria-busy={isFetching}
      className={isFetching ? 'opacity-50 transition-opacity' : ''}
    >
      <div className="divide-y">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            canDelete={canDelete(comment)}
            onDelete={onDelete}
          />
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        isFetching={isFetching}
        onPageChange={onPageChange}
      />
    </div>
  );
}
