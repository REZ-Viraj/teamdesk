import { apiClient } from '@/lib/api-client';
import type { Project } from './types';

export function getProject(id: string): Promise<Project> {
  return apiClient.get<Project>(`/projects/${id}`);
}
