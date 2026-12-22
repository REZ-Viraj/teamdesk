'use client';

import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SearchInput } from '@/components/shared/SearchInput';
import { useUsers } from '@/features/users/use-users';
import type { TaskFilters as TaskFilterValues } from '../types';
import type { TaskStatus, TaskPriority } from '@/lib/domain-types';

interface TaskFiltersProps {
  filters: TaskFilterValues;
  onChange: (filters: TaskFilterValues) => void;
  onClear: () => void;
}

export function TaskFilters({
  filters,
  onChange,
  onClear,
}: TaskFiltersProps) {
  const { data: usersData } = useUsers({
    isActive: true,
    limit: 50,
  });

  const handleSearch = useCallback(
    (q: string) => onChange({ ...filters, q: q || undefined }),
    [filters, onChange],
  );

  const hasFilters = Boolean(
    filters.q || filters.status || filters.priority || filters.assigneeId,
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          key={filters.q ?? ''}
          value={filters.q ?? ''}
          onChange={handleSearch}
          placeholder="Search task titles..."
          label="Search tasks"
        />

        <Select
          value={filters.status ?? 'ALL'}
          onValueChange={(value) =>
            onChange({
              ...filters,
              status: value === 'ALL' ? undefined : (value as TaskStatus),
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="TODO">To do</SelectItem>
            <SelectItem value="IN_PROGRESS">In progress</SelectItem>
            <SelectItem value="IN_REVIEW">In review</SelectItem>
            <SelectItem value="DONE">Done</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.priority ?? 'ALL'}
          onValueChange={(value) =>
            onChange({
              ...filters,
              priority:
                value === 'ALL' ? undefined : (value as TaskPriority),
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All priorities</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="URGENT">Urgent</SelectItem>
          </SelectContent>
        </Select>

              <Select
          value={filters.assigneeId ?? 'ALL'}
          onValueChange={(value) =>
            onChange({
              ...filters,
              assigneeId:
                !value || value === 'ALL' ? undefined : value,
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All assignees" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All assignees</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {usersData?.data.map((user) => (
              <SelectItem key={user.id} value={user.id}>
                {user.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasFilters && (
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClear}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
