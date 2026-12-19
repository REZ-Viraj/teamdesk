
import { apiClient } from '@/lib/api-client';
import type { CurrentUser } from './types';

export function getCurrentUser(): Promise<CurrentUser> {
  return apiClient.get<CurrentUser>('/auth/me');
}

export function logout(): Promise<void> {
  return apiClient.post<void>('/auth/logout');
}
