import { apiClient } from '@/lib/api-client';
import type { User } from './types';

export type CreateMemberInput = {
  fullName: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'MEMBER';
};

export type UpdateMemberInput = {
  role?: 'ADMIN' | 'MEMBER';
  isActive?: boolean;
};

export function createMember(input: CreateMemberInput): Promise<User> {
  return apiClient.post<User>('/users', input);
}

export function updateMember(
  userId: string,
  input: UpdateMemberInput,
): Promise<User> {
  return apiClient.patch<User>(`/users/${userId}`, input);
}
