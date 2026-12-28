'use client';

import Link from 'next/link';

import { DataTable } from '@/components/shared/DataTable';
import type { DataTableColumn } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatDueDate, formatRelativeTime } from '@/lib/format';
import { isOverdue } from '../utils';

import { TaskRowActions } from './TaskRowActions';
import { StatusSelect } from './StatusSelect';
import { useChangeTaskStatus } from '../use-change-task-status';
import { canChangeStatus } from '../permissions';

import type { CurrentUser } from '@/features/auth/types';
import type { Task } from '../types';

interface TaskTableProps {
  projectId: string;
  tasks: Task[];
  isLoading: boolean;
  isFetching: boolean;
  hasFilters: boolean;
  user: CurrentUser | null;
  isArchived: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskTable({
  projectId,
  tasks,
  isLoading,
  isFetching,
  hasFilters,
  user,
  isArchived,
  onEdit,
  onDelete,
}: TaskTableProps) {
  const statusMutation = useChangeTaskStatus(projectId);

  const columns: DataTableColumn<Task>[] = [
    {
      id: 'title',
      header: 'Title',
      cell: (task) => (
        <Link
          href={`/tasks/${task.id}`}
          className="font-medium text-primary hover:underline"
        >
          {task.title}
        </Link>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      cell: (task) => {
        const canUpdateStatus = !isArchived && canChangeStatus(user, task);

        if (!canUpdateStatus) {
          return <StatusBadge status={task.status} />;
        }

        return (
          <StatusSelect
            status={task.status}
            disabled={
              statusMutation.isPending &&
              statusMutation.variables?.taskId === task.id
            }
            onChange={(status) => {
              statusMutation.mutate({
                taskId: task.id,
                status,
              });
            }}
          />
        );
      },
    },
    {
      id: 'priority',
      header: 'Priority',
      cell: (task) => <PriorityBadge priority={task.priority} />,
    },
    {
      id: 'assignee',
      header: 'Assignee',
      cell: (task) => task.assignee?.fullName ?? '—',
    },
    {
      id: 'dueDate',
      header: 'Due date',
      cell: (task) => {
        const overdue = isOverdue(task);

        return (
          <div className="flex flex-col gap-1">
            <span className={overdue ? 'font-medium text-red-600' : ''}>
              {formatDueDate(task.dueDate)}
            </span>

            {overdue && (
              <span className="text-xs font-medium text-red-600">
                Overdue
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'updatedAt',
      header: 'Updated',
      cell: (task) => (
        <time
          dateTime={task.updatedAt}
          title={new Date(task.updatedAt).toLocaleString()}
          className="text-sm text-muted-foreground"
        >
          {formatRelativeTime(task.updatedAt)}
        </time>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      className: 'w-16 text-right',
      cell: (task) => (
        <TaskRowActions
          task={task}
          user={user}
          isArchived={isArchived}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={tasks}
      getRowId={(task) => task.id}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={
        <EmptyState
          title={hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
          description={
            hasFilters
              ? 'Try changing or clearing your filters.'
              : 'Tasks for this project will appear here.'
          }
        />
      }
    />
  );
}
