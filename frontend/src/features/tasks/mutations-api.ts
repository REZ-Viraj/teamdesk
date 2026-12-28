import { apiClient } from '@/lib/api-client';
import type { Task } from './types';
import type { TaskFormValues } from './schemas';
import type { TaskStatus } from '@/lib/domain-types';

export type TaskMutationInput = {
  title: string;
  description: string | null;
  priority: TaskFormValues['priority'];
  dueDate: string | null;
  assigneeId: string | null;
};

export function createTask(
  projectId: string,
  data: TaskMutationInput,
): Promise<Task> {
  return apiClient.post(`/projects/${projectId}/tasks`, data);
}

export function updateTask(
  taskId: string,
  data: Partial<TaskMutationInput>,
): Promise<Task> {
  return apiClient.patch(`/tasks/${taskId}`, data);
}

export function deleteTask(taskId: string): Promise<void> {
  return apiClient.delete(`/tasks/${taskId}`);
}

export function changeTaskStatus(
  taskId: string,
  status: TaskStatus,
): Promise<Task> {
  return apiClient.patch(`/tasks/${taskId}/status`, { status });
}
