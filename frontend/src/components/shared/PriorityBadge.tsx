import { AlertCircle, ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { TaskPriority } from '@/lib/domain-types';

const priorityConfig: Record<
  TaskPriority,
  {
    label: string;
    className: string;
    icon: typeof ArrowDown;
  }
> = {
  LOW: {
    label: 'Low',
    className: 'border-blue-200 bg-blue-50 text-blue-700',
    icon: ArrowDown,
  },
  MEDIUM: {
    label: 'Medium',
    className: 'border-yellow-200 bg-yellow-50 text-yellow-700',
    icon: Minus,
  },
  HIGH: {
    label: 'High',
    className: 'border-orange-200 bg-orange-50 text-orange-700',
    icon: ArrowUp,
  },
  URGENT: {
    label: 'Urgent',
    className: 'border-red-200 bg-red-50 text-red-700',
    icon: AlertCircle,
  },
};

interface PriorityBadgeProps {
  priority: TaskPriority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={config.className}>
      <Icon className="mr-1 size-3" aria-hidden="true" />
      {config.label}
    </Badge>
  );
}