'use client';

import { useState } from 'react';

import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { ErrorState } from '@/components/shared/ErrorState';
import { ApiError } from '@/lib/api-client';
import { notifyError, notifySuccess } from '@/lib/notify';

import { useCurrentUser } from '@/features/auth/use-session';
import { useProject } from '@/features/projects/use-project';

import {
  useAddComment,
  useComments,
  useDeleteComment,
} from '../hooks';
import type { CommentDto } from '../types';

import { CommentForm } from './CommentForm';
import { CommentList } from './CommentList';

interface CommentsSectionProps {
  taskId: string;
  projectId: string;
}

export function CommentsSection({
  taskId,
  projectId,
}: CommentsSectionProps) {
  const [page, setPage] = useState(1);
  const [selectedComment, setSelectedComment] =
    useState<CommentDto | null>(null);

  const commentsQuery = useComments(taskId, page);
  const addMutation = useAddComment(taskId);
  const deleteMutation = useDeleteComment(taskId);

  const projectQuery = useProject(projectId);
  const userQuery = useCurrentUser();

  const isArchived = projectQuery.data?.status === 'ARCHIVED';
  const currentUser = userQuery.data;

  const canDelete = (comment: CommentDto) =>
    Boolean(
      currentUser &&
      !isArchived &&
      (currentUser.role === 'ADMIN' ||
        currentUser.id === comment.author.id),
    );

  const handleAddComment = async (body: string) => {
    await addMutation.mutateAsync(body);

    const totalPages = commentsQuery.data?.meta.totalPages ?? 1;
    const newTotal = (commentsQuery.data?.meta.total ?? 0) + 1;
    const lastPage = Math.max(1, Math.ceil(newTotal / 20));

    setPage(Math.max(totalPages, lastPage));
  };

  const handleDeleteComment = async () => {
    if (!selectedComment) return;

    try {
      await deleteMutation.mutateAsync(selectedComment.id);
      setSelectedComment(null);
      notifySuccess('Comment deleted');
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 403
      ) {
        notifyError("You don't have permission to do that.");
        return;
      }

      notifyError(error);
    }
  };

  return (
    <section className="space-y-4 border-t pt-5">
      <h2 className="text-lg font-semibold">
        Comments ({commentsQuery.data?.meta.total ?? 0})
      </h2>

      {isArchived && (
        <p className="text-sm text-muted-foreground">
          Comments are read-only because this project is archived
        </p>
      )}

      {!isArchived && (
        <CommentForm
          isPending={addMutation.isPending}
          onSubmit={handleAddComment}
        />
      )}

      {commentsQuery.isLoading && (
        <div className="animate-pulse space-y-3" aria-label="Loading comments">
          <div className="h-12 rounded bg-muted" />
          <div className="h-12 rounded bg-muted" />
          <div className="h-12 rounded bg-muted" />
        </div>
      )}

      {commentsQuery.isError && (
        <ErrorState
          message="Unable to load comments."
          onRetry={() => commentsQuery.refetch()}
        />
      )}

      {commentsQuery.isSuccess && (
        <CommentList
          comments={commentsQuery.data.data}
          page={commentsQuery.data.meta.page}
          totalPages={commentsQuery.data.meta.totalPages}
          total={commentsQuery.data.meta.total}
          isFetching={commentsQuery.isFetching}
          onPageChange={setPage}
          canDelete={canDelete}
          onDelete={setSelectedComment}
        />
      )}

      <ConfirmDialog
        open={Boolean(selectedComment)}
        onOpenChange={(open) => {
          if (!open) setSelectedComment(null);
        }}
        title="Delete comment?"
        description="This comment will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete comment"
        destructive
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteComment}
      />
    </section>
  );
}
