import type { DashboardTasksByStatus } from '../types';

interface StatusBarsProps {
  tasksByStatus: DashboardTasksByStatus;
}

const statusConfig = [
  { key: 'TODO', label: 'To do', color: 'bg-slate-400' },
  { key: 'IN_PROGRESS', label: 'In progress', color: 'bg-blue-500' },
  { key: 'IN_REVIEW', label: 'In review', color: 'bg-amber-500' },
  { key: 'DONE', label: 'Done', color: 'bg-emerald-500' },
] as const;

export function StatusBars({ tasksByStatus }: StatusBarsProps) {
  const maxCount = Math.max(
    ...statusConfig.map((status) => tasksByStatus[status.key]),
    0,
  );

  return (
    <div className="space-y-5">
      {statusConfig.map((status) => {
        const count = tasksByStatus[status.key];
        const width = maxCount === 0 ? 0 : (count / maxCount) * 100;

        return (
          <div key={status.key} className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium text-foreground">
                {status.label}
              </span>

              <span className="text-muted-foreground tabular-nums">
                {count}
              </span>
            </div>

            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`${status.label} tasks`}
              aria-valuenow={count}
              aria-valuemin={0}
              aria-valuemax={maxCount}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${status.color}`}
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
