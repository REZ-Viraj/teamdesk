import type { TaskPriority, TaskStatus } from '@/lib/domain-types';

export type UserRef = {
  id: string;
  fullName: string;
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  project: {
    id: string;
    name: string;
  };
  assignee: UserRef | null;
  createdBy: UserRef;
  createdAt: string;
  updatedAt: string;
};

export type TaskFilters = {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  q?: string;
  page?: number;
  limit?: number;
};