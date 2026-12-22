
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { formatDate, formatRelativeTime } from '@/lib/format';
import type { Task } from '../types';

interface TaskDetailsPanelProps {
  task: Task;
}

export function TaskDetailsPanel({ task }: TaskDetailsPanelProps) {
  return (
    <aside className="rounded-lg border bg-card p-5">
      <h2 className="mb-5 text-lg font-semibold">Details</h2>

      <dl className="space-y-5 text-sm">
        <div>
          <dt className="mb-2 text-muted-foreground">Status</dt>
          <dd>
            <StatusBadge status={task.status} />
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
          <dd className="font-medium">{formatDate(task.dueDate)}</dd>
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

