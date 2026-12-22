import { apiClient } from '@/lib/api-client';
import type { CurrentUser, LoginInput, RegisterInput } from './types';

export function login(input: LoginInput): Promise<CurrentUser> {
  return apiClient.post<CurrentUser>('/auth/login', input);
}

export function register(input: RegisterInput): Promise<CurrentUser> {
  return apiClient.post<CurrentUser>('/auth/register', input);
}

export function getCurrentUser(): Promise<CurrentUser> {
  return apiClient.get<CurrentUser>('/auth/me');
}

export function logout(): Promise<void> {
  return apiClient.post<void>('/auth/logout');
}
