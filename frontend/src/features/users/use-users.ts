'use client';

import {
  keepPreviousData,
  useQuery,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import { getUsers } from './api';
import type { UserFilters } from './types';

export function useUsers(filters: UserFilters = {}) {
  return useQuery({
    queryKey: queryKeys.users.list(filters),
    queryFn: () => getUsers(filters),
    placeholderData: keepPreviousData,
  });
}
