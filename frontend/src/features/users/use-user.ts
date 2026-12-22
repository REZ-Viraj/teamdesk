'use client';

import { useQuery } from '@tanstack/react-query';

import { getUser } from './api';

export function useUser(id: string) {
  return useQuery({
    queryKey: ['users', 'detail', id],
    queryFn: () => getUser(id),
    enabled: Boolean(id),
  });
}
