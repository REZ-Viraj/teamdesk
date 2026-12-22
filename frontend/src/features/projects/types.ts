export type { Paginated } from '@/lib/types';

export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';

export type ProjectListStatus = ProjectStatus | 'ALL';

export interface UserRef {
  id: string;
  fullName: string;
}

export interface ProjectDto {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  taskCount: number;
  createdBy: UserRef;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectListParams {
  status: ProjectListStatus;
  q?: string;
  page: number;
  limit: number;
}

export interface CreateProjectInput {
  name: string;
  description: string | null;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string | null;
}
export type Project = ProjectDto;