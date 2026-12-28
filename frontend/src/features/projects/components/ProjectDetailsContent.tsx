'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { useProject } from '@/features/projects/use-project';
import { ProjectHeader } from '@/features/projects/components/ProjectHeader';
import { TaskFilters } from '@/features/tasks/components/TaskFilters';
import { TaskTable } from '@/features/tasks/components/TaskTable';
import { useTasks } from '@/features/tasks/hooks';
import { useTaskUrlFilters } from '@/features/tasks/hooks/use-task-url-filters';

import { useCurrentUser } from '@/features/auth/hooks';
import {
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from '@/features/tasks/use-task-mutations';
import { TaskFormDialog } from '@/features/tasks/components/TaskFormDialog';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Pagination } from '@/components/shared/Pagination';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';

import { ApiError } from '@/lib/api-client';
import { notifyError, notifySuccess } from '@/lib/notify';

import type { Task } from '@/features/tasks/types';
import type { TaskFormValues } from '@/features/tasks/schemas';

interface ProjectDetailsContentProps {
  projectId: string;
}

export function ProjectDetailsContent({
  projectId,
}: ProjectDetailsContentProps) {
  const { filters, updateFilters, changePage, clearFilters } =
    useTaskUrlFilters();

  const projectQuery = useProject(projectId);
  const tasksQuery = useTasks(projectId, filters);
  const currentUserQuery = useCurrentUser();

  const createMutation = useCreateTask(projectId);
  const updateMutation = useUpdateTask(projectId);
  const deleteMutation = useDeleteTask(projectId);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  if (projectQuery.isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 rounded bg-muted" />
        <div className="h-4 w-96 max-w-full rounded bg-muted" />
        <div className="h-48 rounded bg-muted" />
      </div>
    );
  }

  if (projectQuery.isError) {
    if (
      projectQuery.error instanceof ApiError &&
      projectQuery.error.status === 404
    ) {
      return (
        <EmptyState
          title="Project not found"
          description="This project does not exist or you do not have access to it."
        />
      );
    }

    return (
      <ErrorState
        message="Unable to load this project."
        onRetry={() => projectQuery.refetch()}
      />
    );
  }

  const project = projectQuery.data;

  if (!project) {
    return null;
  }

  const isArchived = project.status === 'ARCHIVED';

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);

    if (!open) {
      setEditingTask(null);
    }
  };

  const handleTaskSubmit = async (values: TaskFormValues) => {
    const payload = {
      title: values.title.trim(),
      description: values.description?.trim() || null,
      priority: values.priority,
      dueDate: values.dueDate || null,
      assigneeId: values.assigneeId || null,
    };

    if (editingTask) {
      await updateMutation.mutateAsync({
        taskId: editingTask.id,
        data: payload,
      });

      notifySuccess('Task updated');
      return;
    }

    await createMutation.mutateAsync(payload);
    notifySuccess('Task created');
  };

  const handleDelete = async () => {
    if (!deletingTask) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(deletingTask.id);
      notifySuccess('Task deleted');
      setDeletingTask(null);
    } catch (error) {
      notifyError(error);
    }
  };

  const isFormPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />

      <section aria-label="Project tasks" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Tasks</h2>
            <p className="text-sm text-muted-foreground">
              View and filter tasks belonging to this project.
            </p>
          </div>

          {!isArchived && (
            <Button onClick={handleOpenCreate}>
              <Plus className="size-4" />
              New task
            </Button>
          )}
        </div>

        <TaskFilters
          filters={filters}
          onChange={updateFilters}
          onClear={clearFilters}
        />

        {tasksQuery.isError ? (
          <ErrorState
            message="Unable to load tasks."
            onRetry={() => tasksQuery.refetch()}
          />
        ) : (
          <>
            <TaskTable
              projectId={projectId}
              tasks={tasksQuery.data?.data ?? []}
              isLoading={tasksQuery.isLoading}
              isFetching={tasksQuery.isFetching}
              hasFilters={Boolean(
                filters.q ||
                filters.status ||
                filters.priority ||
                filters.assigneeId,
              )}
              user={currentUserQuery.data ?? null}
              isArchived={isArchived}
              onEdit={handleEdit}
              onDelete={setDeletingTask}
            />

            {!tasksQuery.isLoading && (
              <Pagination
                page={tasksQuery.data?.meta.page ?? filters.page ?? 1}
                totalPages={tasksQuery.data?.meta.totalPages ?? 0}
                total={tasksQuery.data?.meta.total ?? 0}
                isFetching={tasksQuery.isFetching}
                onPageChange={changePage}
              />
            )}
          </>
        )}
      </section>

      {!isArchived && (
        <>
          <TaskFormDialog
            open={formOpen}
            onOpenChange={handleFormOpenChange}
            mode={editingTask ? 'edit' : 'create'}
            task={editingTask}
            isPending={isFormPending}
            onSubmit={handleTaskSubmit}
          />

          <ConfirmDialog
            open={deletingTask !== null}
            onOpenChange={(open) => {
              if (!open && !deleteMutation.isPending) {
                setDeletingTask(null);
              }
            }}
            title="Delete task?"
            description={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
            confirmLabel="Delete task"
            destructive
            isPending={deleteMutation.isPending}
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  );
}
