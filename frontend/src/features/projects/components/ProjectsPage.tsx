'use client';

import { useCallback, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Plus } from 'lucide-react';

import PageHeader from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { ErrorState } from '@/components/shared/ErrorState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { ApiError } from '@/lib/api-client';

import {
  useArchiveProject,
  useCreateProject,
  useProjects,
  useUnarchiveProject,
  useUpdateProject,
} from '../hooks';

import { ProjectsTable } from './ProjectsTable';
import { ProjectFormDialog } from './ProjectFormDialog';

import type { ProjectDto, ProjectListStatus } from '../types';

const PAGE_SIZE = 10;

interface ProjectsPageProps {
  isAdmin: boolean;
}

type ConfirmationAction = 'archive' | 'unarchive';

function getValidStatus(value: string | null): ProjectListStatus {
  if (value === 'ARCHIVED' || value === 'ALL') {
    return value;
  }

  return 'ACTIVE';
}

export function ProjectsPage({ isAdmin }: ProjectsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = getValidStatus(searchParams.get('status'));
  const search = searchParams.get('q') ?? '';
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get('page') ?? '1', 10) || 1,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectDto | null>(null);

  const [confirmationProject, setConfirmationProject] =
    useState<ProjectDto | null>(null);

  const [confirmationAction, setConfirmationAction] =
    useState<ConfirmationAction>('archive');

  const projectsQuery = useProjects({
    status,
    q: search || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const archiveMutation = useArchiveProject();
  const unarchiveMutation = useUnarchiveProject();

  const updateUrl = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });

      const query = params.toString();

      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      const nextSearch = value.trim();

      if (nextSearch !== search) {
        updateUrl({
          q: nextSearch || null,
          page: '1',
        });
      }
    },
    [search, updateUrl],
  );

  const handleStatusChange = (value: string | null) => {
    if (!value || value === status) {
      return;
    }

    updateUrl({
      status: value === 'ACTIVE' ? null : value,
      page: '1',
    });
  };

  const handlePageChange = (nextPage: number) => {
    updateUrl({
      page: nextPage === 1 ? null : String(nextPage),
    });
  };

  const openCreateDialog = () => {
    setEditingProject(null);
    setFormOpen(true);
  };

  const openEditDialog = (project: ProjectDto) => {
    setEditingProject(project);
    setFormOpen(true);
  };

  const closeFormDialog = (open: boolean) => {
    setFormOpen(open);

    if (!open) {
      setEditingProject(null);
    }
  };

  const handleProjectSubmit = async (values: {
    name: string;
    description: string | null;
  }) => {
    if (editingProject) {
      await updateMutation.mutateAsync({
        projectId: editingProject.id,
        input: values,
      });
      return;
    }

    await createMutation.mutateAsync(values);
  };

  const openConfirmation = (
    project: ProjectDto,
    action: ConfirmationAction,
  ) => {
    setConfirmationProject(project);
    setConfirmationAction(action);
  };

  const handleConfirmation = async () => {
    if (!confirmationProject) {
      return;
    }

    try {
      if (confirmationAction === 'archive') {
        await archiveMutation.mutateAsync(confirmationProject.id);
      } else {
        await unarchiveMutation.mutateAsync(confirmationProject.id);
      }

      setConfirmationProject(null);
    } catch {
      // The mutation hook already displays the API error notification.
    }
  };

  const isFormPending = createMutation.isPending || updateMutation.isPending;

  const isConfirmationPending =
    archiveMutation.isPending || unarchiveMutation.isPending;

  const projects = projectsQuery.data?.data ?? [];
  const pagination = projectsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Manage and track your organization's projects."
        actions={
          isAdmin ? (
            <Button onClick={openCreateDialog}>
              <Plus className="size-4" />
              New project
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:max-w-sm">
          <SearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder="Search projects..."
            label="Search projects"
          />
        </div>

        <div className="w-full sm:w-44">
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
              <SelectItem value="ALL">All projects</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {projectsQuery.isError ? (
        <ErrorState
          message={
            projectsQuery.error instanceof ApiError
              ? projectsQuery.error.message
              : 'Unable to load projects. Please try again.'
          }
          onRetry={() => {
            void projectsQuery.refetch();
          }}
        />
      ) : (
        <>
          <ProjectsTable
            projects={projects}
            isLoading={projectsQuery.isLoading}
            isFetching={projectsQuery.isFetching}
            isAdmin={isAdmin}
            onEdit={openEditDialog}
            onArchive={(project) => openConfirmation(project, 'archive')}
            onUnarchive={(project) => openConfirmation(project, 'unarchive')}
          />

          {pagination && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              isFetching={projectsQuery.isFetching}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      {isAdmin && (
        <>
          <ProjectFormDialog
            open={formOpen}
            onOpenChange={closeFormDialog}
            project={editingProject}
            isPending={isFormPending}
            onSubmit={handleProjectSubmit}
          />

          <ConfirmDialog
            open={confirmationProject !== null}
            onOpenChange={(open) => {
              if (!open) {
                setConfirmationProject(null);
              }
            }}
            title={
              confirmationAction === 'archive'
                ? 'Archive project?'
                : 'Unarchive project?'
            }
            description={
              confirmationAction === 'archive'
                ? `Are you sure you want to archive "${confirmationProject?.name}"?`
                : `Are you sure you want to restore "${confirmationProject?.name}"?`
            }
            confirmLabel={
              confirmationAction === 'archive'
                ? 'Archive project'
                : 'Unarchive project'
            }
            destructive={confirmationAction === 'archive'}
            isPending={isConfirmationPending}
            onConfirm={handleConfirmation}
          />
        </>
      )}
    </div>
  );
}
