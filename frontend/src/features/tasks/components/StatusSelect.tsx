'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { TaskStatus } from '@/lib/domain-types';

interface StatusSelectProps {
  status: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
}

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: 'TODO', label: 'To do' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'IN_REVIEW', label: 'In review' },
  { value: 'DONE', label: 'Done' },
];

export function StatusSelect({
  status,
  onChange,
  disabled = false,
}: StatusSelectProps) {
  return (
    <Select
      value={status}
      onValueChange={(value) => {
        if (value) {
          onChange(value as TaskStatus);
        }
      }}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label="Change status"
        className="h-auto w-fit border-0 bg-transparent p-0 shadow-none hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SelectValue>
          <StatusBadge status={status} />
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        {statusOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
