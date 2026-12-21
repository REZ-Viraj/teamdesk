export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';

export type Project = {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  taskCount: number;
  createdBy: {
    id: string;
    fullName: string;
  };
  createdAt: string;
  updatedAt: string;
};
