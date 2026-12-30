
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { QueryErrorView } from '@/components/shared/QueryErrorView';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';

import { useProject } from '@/features/projects/use-project';
import { useCurrentUser } from '@/features/auth/hooks';
import { useTask } from '@/features/tasks/use-task';
import {
  canEditTask,
  canDeleteTask,
} from '@/features/tasks/permissions';
import {
  useUpdateTask,
  useDeleteTask,
} from '@/features/tasks/use-task-mutations';
import { CommentsSection } from '@/features/comments/components/CommentsSection';

import { TaskFormDialog } from './TaskFormDialog';
import { TaskDetailsPanel } from './TaskDetailsPanel';

interface TaskDetailsProps {
  taskId: string;
}

export function TaskDetails({ taskId }: TaskDetailsProps) {
  const router = useRouter();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const taskQuery = useTask(taskId);
  const task = taskQuery.data;

  const projectId = task?.project.id ?? '';
  const projectQuery = useProject(projectId);

  const userQuery = useCurrentUser();

  const updateMutation = useUpdateTask(projectId);
  const deleteMutation = useDeleteTask(projectId);

  if (taskQuery.isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-64 rounded bg-muted" />
        <div className="h-32 rounded bg-muted" />
      </div>
    );
  }

  if (taskQuery.isError) {
    return (
      <QueryErrorView
        error={taskQuery.error}
        notFoundTitle="Task not found"
        errorMessage="Unable to load task."
        onRetry={() => taskQuery.refetch()}
      />
    );
  }

  if (!task) return null;

  if (projectQuery.isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading project details"
        className="animate-pulse space-y-4"
      >
        <div className="h-8 w-64 rounded bg-muted" />
        <div className="h-32 rounded bg-muted" />
      </div>
    );
  }

  if (projectQuery.isError) {
    return (
      <QueryErrorView
        error={projectQuery.error}
        notFoundTitle="Project not found"
        errorMessage="Unable to load project details."
        onRetry={() => projectQuery.refetch()}
      />
    );
  }

  const isArchived = projectQuery.data?.status === 'ARCHIVED';

  const canManage =
    projectQuery.isSuccess &&
    !isArchived &&
    (canEditTask(userQuery.data, task) ||
      canDeleteTask(userQuery.data, task));

  const handleUpdate = async (
    values: Parameters<Parameters<typeof TaskFormDialog>[0]['onSubmit']>[0],
  ) => {
    try {
      await updateMutation.mutateAsync({
        taskId: task.id,
        data: {
          ...values,
          description: values.description || null,
          dueDate: values.dueDate || null,
          assigneeId: values.assigneeId || null,
        },
      });

      setEditOpen(false);
      notifySuccess('Task updated');
    } catch (error) {
      notifyError(error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(task.id);
      notifySuccess('Task deleted');
      router.replace(`/projects/${task.project.id}`);
    } catch (error) {
      notifyError(error);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href={`/projects/${task.project.id}`}
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {task.project.name}
      </Link>

      {isArchived && (
        <div
          role="status"
          className="rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-800"
        >
          This project is archived and read-only
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{task.title}</h1>

        {canManage && (
          <div className="flex gap-2">
            {canEditTask(userQuery.data, task) && (
              <Button
                variant="outline"
                onClick={() => setEditOpen(true)}
              >
                Edit
              </Button>
            )}

            {canDeleteTask(userQuery.data, task) && (
              <Button
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
              >
                Delete
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="order-2 space-y-4 rounded-lg border bg-card p-5 lg:order-1">
          <div>
            <h2 className="mb-2 text-sm font-semibold">Description</h2>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {task.description || 'No description'}
            </p>
          </div>

          <CommentsSection
            taskId={task.id}
            projectId={task.project.id}
          />
        </section>

        <div className="order-1 lg:order-2">
          <TaskDetailsPanel task={task} />
        </div>
      </div>

      <TaskFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        task={task}
        isPending={updateMutation.isPending}
        onSubmit={handleUpdate}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete task?"
        description="This action cannot be undone. The task will be permanently deleted."
        confirmLabel="Delete"
        destructive
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
