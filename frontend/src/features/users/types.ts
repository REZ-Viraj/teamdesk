import type { Role } from '@/lib/domain-types';

export type User = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
  joinedAt: string;
};

export type UserFilters = {
  q?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export type UserDetail = User & {
  openTaskCount: number;
};
