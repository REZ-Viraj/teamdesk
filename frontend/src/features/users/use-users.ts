'use client';

import { useQuery } from '@tanstack/react-query';

import { getUsers } from './api';
import type { UserFilters } from './types';

export function useUsers(filters: UserFilters = {}) {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => getUsers(filters),
  });
}