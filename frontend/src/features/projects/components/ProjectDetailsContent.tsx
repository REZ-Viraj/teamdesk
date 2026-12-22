'use client';

import { useProject } from '@/features/projects/use-project';
import { ProjectHeader } from '@/features/projects/components/ProjectHeader';
import { TaskFilters } from '@/features/tasks/components/TaskFilters';
import { TaskTable } from '@/features/tasks/components/TaskTable';
import { useTasks } from '@/features/tasks/hooks';
import { useTaskUrlFilters } from '@/features/tasks/hooks/use-task-url-filters';
import { Pagination } from '@/components/shared/Pagination';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { ApiError } from '@/lib/api-client';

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
    if (projectQuery.error instanceof ApiError && projectQuery.error.status === 404) {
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

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />

      <section aria-label="Project tasks" className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Tasks</h2>
          <p className="text-sm text-muted-foreground">
            View and filter tasks belonging to this project.
          </p>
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
              tasks={tasksQuery.data?.data ?? []}
              isLoading={tasksQuery.isLoading}
              isFetching={tasksQuery.isFetching}
              hasFilters={Boolean(
                filters.q ||
                filters.status ||
                filters.priority ||
                filters.assigneeId
              )}
            />

            {!tasksQuery.isLoading && (
              <Pagination
                page={tasksQuery.data?.meta.page ?? filters.page ?? 1}
                totalPages={tasksQuery.data?.meta.totalPages ?? 0}
                total={tasksQuery.data?.meta.total ?? 0}
                onPageChange={changePage}
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}
