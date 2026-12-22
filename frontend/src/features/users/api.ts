import { apiClient } from '@/lib/api-client';
import type { Paginated } from '@/lib/types';
import type { User, UserFilters } from './types';

export function getUsers(
  filters: UserFilters = {},
): Promise<Paginated<User>> {
  return apiClient.get<Paginated<User>>('/users', {
    params: filters,
  });
}