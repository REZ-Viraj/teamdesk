import { Prisma } from '@prisma/client';
import { ProjectDto } from './dto/project.dto';

export const PROJECT_INCLUDE = {
  createdBy: {
    select: {
      id: true,
      fullName: true,
    },
  },
  _count: {
    select: {
      tasks: true,
    },
  },
} satisfies Prisma.ProjectInclude;

export type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: typeof PROJECT_INCLUDE;
}>;

export function mapProjectToDto(project: ProjectWithRelations): ProjectDto {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    status: project.status,
    taskCount: project._count.tasks,
    createdBy: {
      id: project.createdBy.id,
      fullName: project.createdBy.fullName,
    },
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}
