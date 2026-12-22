
'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { TaskFilters } from '../types';
import type { TaskPriority, TaskStatus } from '@/lib/domain-types';

const VALID_STATUSES: TaskStatus[] = [
  'TODO',
  'IN_PROGRESS',
  'IN_REVIEW',
  'DONE',
];

const VALID_PRIORITIES: TaskPriority[] = [
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT',
];

export function useTaskUrlFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo<TaskFilters>(() => {
    const status = searchParams.get('status') as TaskStatus | null;
    const priority = searchParams.get('priority') as TaskPriority | null;
    const assigneeId = searchParams.get('assigneeId') || undefined;
    const q = searchParams.get('q') || undefined;
    const rawPage = Number(searchParams.get('page') || 1);

    return {
      status: status && VALID_STATUSES.includes(status) ? status : undefined,
      priority:
        priority && VALID_PRIORITIES.includes(priority)
          ? priority
          : undefined,
      assigneeId,
      q,
      page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
      limit: 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (updates: Partial<TaskFilters>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      // Reset pagination whenever a filter changes.
      params.delete('page');

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const changePage = useCallback(
    (page: number) => {


      const params = new URLSearchParams(searchParams.toString());

      if (page <= 1) {
        params.delete('page');
      } else {
        params.set('page', String(page));
      }

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const clearFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  return {
    filters,
    updateFilters,
    changePage,
    clearFilters,
  };
}
