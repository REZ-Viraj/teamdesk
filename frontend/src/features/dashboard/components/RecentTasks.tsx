import Link from 'next/link';
import { ArrowUpRight, ClipboardList } from 'lucide-react';

import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatRelativeTime } from '@/lib/format';

import type { DashboardTask } from '../types';

interface RecentTasksProps {
  tasks: DashboardTask[];
}

export function RecentTasks({ tasks }: RecentTasksProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <ClipboardList
          className="mb-3 size-9 text-muted-foreground"
          aria-hidden="true"
        />

        <p className="text-sm font-medium">No recent tasks</p>

        <p className="mt-1 text-sm text-muted-foreground">
          Recently updated tasks will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {tasks.slice(0, 5).map((task) => (
        <div
          key={task.id}
          className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <Link
              href={`/tasks/${task.id}`}
              className="group inline-flex max-w-full items-center gap-1 font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="truncate">{task.title}</span>

              <ArrowUpRight
                className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Link>

            <p className="mt-1 truncate text-sm text-muted-foreground">
              {task.project.name}
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
            <StatusBadge status={task.status} />

            <time
              dateTime={task.updatedAt}
              title={new Date(task.updatedAt).toLocaleString()}
              className="whitespace-nowrap text-xs text-muted-foreground"
            >
              {formatRelativeTime(task.updatedAt)}
            </time>
          </div>
        </div>
      ))}
    </div>
  );
}
