
import { Badge } from '@/components/ui/badge';
import type { TaskStatus } from '@/lib/domain-types';

const statusConfig: Record<
  TaskStatus,
  { label: string; variant: 'secondary' | 'default' | 'outline' }
> = {
  TODO: { label: 'To do', variant: 'secondary' },
  IN_PROGRESS: { label: 'In progress', variant: 'default' },
  IN_REVIEW: { label: 'In review', variant: 'outline' },
  DONE: { label: 'Done', variant: 'secondary' },
};

interface StatusBadgeProps {
  status: TaskStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
}
