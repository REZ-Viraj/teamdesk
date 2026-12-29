import type { Task } from './types';

export function isOverdue(
  task: Pick<Task, 'dueDate' | 'status'>,
): boolean {
  if (!task.dueDate || task.status === 'DONE') {
    return false;
  }

  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  return task.dueDate.slice(0, 10) < todayString;
}