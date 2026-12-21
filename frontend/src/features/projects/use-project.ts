'use client';

import { useQuery } from '@tanstack/react-query';
import { getProject } from './project-api';

export function useProject(id: string) {
  return useQuery({
    queryKey: ['project', id],
    queryFn: () => getProject(id),
    enabled: Boolean(id),
  });
}
