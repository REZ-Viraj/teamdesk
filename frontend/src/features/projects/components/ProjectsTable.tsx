'use client';

import Link from 'next/link';
import { MoreHorizontal, Pencil, Archive, ArchiveRestore } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';

import type { ProjectDto } from '../types';

interface ProjectsTableProps {
  projects: ProjectDto[];
  isLoading: boolean;
  isFetching?: boolean;
  isAdmin: boolean;
  onEdit: (project: ProjectDto) => void;
  onArchive: (project: ProjectDto) => void;
  onUnarchive: (project: ProjectDto) => void;
}

function formatCreatedDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function ProjectsTable({
  projects,
  isLoading,
  isFetching = false,
  isAdmin,
  onEdit,
  onArchive,
  onUnarchive,
}: ProjectsTableProps) {
  const columns: DataTableColumn<ProjectDto>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (project) => (
        <div className="min-w-0">
          <Link
            href={`/projects/${project.id}`}
            className="font-medium text-foreground hover:text-primary hover:underline"
          >
            {project.name}
          </Link>

          {project.description && (
            <p className="mt-1 max-w-xs truncate text-xs text-muted-foreground">
              {project.description}
            </p>
          )}
        </div>
      ),
      className: 'min-w-[220px]',
    },
    {
      id: 'status',
      header: 'Status',
      cell: (project) => (
        <Badge variant={project.status === 'ACTIVE' ? 'secondary' : 'outline'}>
          {project.status === 'ACTIVE' ? 'Active' : 'Archived'}
        </Badge>
      ),
    },
    {
      id: 'tasks',
      header: 'Tasks',
      cell: (project) => (
        <span className="text-sm tabular-nums">{project.taskCount}</span>
      ),
    },
    {
      id: 'created',
      header: 'Created',
      cell: (project) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {formatCreatedDate(project.createdAt)}
        </span>
      ),
    },
  ];

  if (isAdmin) {
    columns.push({
      id: 'actions',
      header: 'Actions',
      className: 'w-16 text-right',
      cell: (project) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${project.name}`}
                />
              }
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              {project.status === 'ACTIVE' ? (
                <>
                  <DropdownMenuItem onClick={() => onEdit(project)}>
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onArchive(project)}
                  >
                    <Archive className="size-4" />
                    Archive
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onClick={() => onUnarchive(project)}>
                  <ArchiveRestore className="size-4" />
                  Unarchive
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    });
  }

  return (
    <DataTable
      columns={columns}
      data={projects}
      getRowId={(project) => project.id}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={
        <EmptyState
          title="No projects yet."
          description="Ask an admin to create a project."
        />
      }
    />
  );
}
