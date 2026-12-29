
'use client';

import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { formatDate, formatDueDate, formatRelativeTime } from '@/lib/format';

import { useCurrentUser } from '@/features/auth/use-session';
import { useProject } from '@/features/projects/use-project';

import { StatusSelect } from './StatusSelect';
import { canChangeStatus } from '../permissions';
import { isOverdue } from '../utils';
import { useChangeTaskStatus } from '../use-change-task-status';
import type { Task } from '../types';

interface TaskDetailsPanelProps {
  task: Task;
}

export function TaskDetailsPanel({ task }: TaskDetailsPanelProps) {
  const userQuery = useCurrentUser();
  const projectQuery = useProject(task.project.id);

  const statusMutation = useChangeTaskStatus(task.project.id);

  const canUpdateStatus =
    userQuery.isSuccess &&
    projectQuery.isSuccess &&
    projectQuery.data.status !== 'ARCHIVED' &&
    canChangeStatus(userQuery.data, task);

  const overdue = isOverdue(task);

  return (
    <aside className="rounded-lg border bg-card p-5">
      <h2 className="mb-5 text-lg font-semibold">Details</h2>

      <dl className="space-y-5 text-sm">
        <div>
          <dt className="mb-2 text-muted-foreground">Status</dt>
          <dd>
            {canUpdateStatus ? (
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
            ) : (
              <StatusBadge status={task.status} />
            )}
          </dd>
        </div>

        <div>
          <dt className="mb-2 text-muted-foreground">Priority</dt>
          <dd>
            <PriorityBadge priority={task.priority} />
          </dd>
        </div>

        <div>
          <dt className="mb-1 text-muted-foreground">Assignee</dt>
          <dd className="font-medium">
            {task.assignee?.fullName ?? 'Unassigned'}
          </dd>
        </div>

        <div>
          <dt className="mb-1 text-muted-foreground">Due date</dt>
          <dd className={overdue ? 'font-medium text-red-600' : 'font-medium'}>
            {formatDueDate(task.dueDate)}
          </dd>
          {overdue && (
            <dd className="mt-1 text-xs font-medium text-red-600">
              Overdue
            </dd>
          )}
        </div>

        <div>
          <dt className="mb-1 text-muted-foreground">Created by</dt>
          <dd className="font-medium">{task.createdBy.fullName}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">
            {formatDate(task.createdAt)}
          </dd>
        </div>

        <div>
          <dt className="mb-1 text-muted-foreground">Last updated</dt>
          <dd
            className="font-medium"
            title={new Date(task.updatedAt).toLocaleString()}
          >
            {formatRelativeTime(task.updatedAt)}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
