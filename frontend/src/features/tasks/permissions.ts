import type { CurrentUser } from '@/features/auth/types';
import type { Task } from './types';

export function canEditTask(
  user: CurrentUser | null | undefined,
  task: Task,
): boolean {
  if (!user) return false;

  return user.role === 'ADMIN' || task.createdBy.id === user.id;
}

export function canDeleteTask(
  user: CurrentUser | null | undefined,
  task: Task,
): boolean {
  if (!user) return false;

  return user.role === 'ADMIN' || task.createdBy.id === user.id;
}

export function canChangeStatus(
  user: CurrentUser | null | undefined,
  task: Task,
): boolean {
  if (!user) return false;

  return (
    user.role === 'ADMIN' ||
    task.createdBy.id === user.id ||
    task.assignee?.id === user.id
  );
}
