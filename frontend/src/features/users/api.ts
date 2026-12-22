import { apiClient } from '@/lib/api-client';
import type { Paginated } from '@/lib/types';
import type { User, UserDetail, UserFilters } from './types';

export function getUsers(filters: UserFilters = {}): Promise<Paginated<User>> {
  return apiClient.get<Paginated<User>>('/users', {
    params: filters,
  });
}

export function getUser(id: string): Promise<UserDetail> {
  return apiClient.get<UserDetail>(`/users/${encodeURIComponent(id)}`);
}
