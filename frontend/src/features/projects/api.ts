import { apiClient } from '@/lib/api-client';

import type {
  CreateProjectInput,
  Paginated,
  ProjectDto,
  ProjectListParams,
  UpdateProjectInput,
} from './types';

export async function getProjects(
  params: ProjectListParams,
): Promise<Paginated<ProjectDto>> {
  return apiClient.get<Paginated<ProjectDto>>('/projects', {
    params: {
      status: params.status,
      q: params.q,
      page: params.page,
      limit: params.limit,
    },
  });
}

export async function createProject(
  input: CreateProjectInput,
): Promise<ProjectDto> {
  return apiClient.post<ProjectDto>('/projects', input);
}

export async function updateProject(
  projectId: string,
  input: UpdateProjectInput,
): Promise<ProjectDto> {
  return apiClient.patch<ProjectDto>(
    `/projects/${encodeURIComponent(projectId)}`,
    input,
  );
}

export async function archiveProject(projectId: string): Promise<ProjectDto> {
  return apiClient.post<ProjectDto>(
    `/projects/${encodeURIComponent(projectId)}/archive`,
  );
}

export async function unarchiveProject(projectId: string): Promise<ProjectDto> {
  return apiClient.post<ProjectDto>(
    `/projects/${encodeURIComponent(projectId)}/unarchive`,
  );
}
