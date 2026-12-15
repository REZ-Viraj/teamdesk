import { Prisma } from '@prisma/client';
import { TaskDto } from './dto/task.dto';

export const TASK_INCLUDE = {
  project: {
    select: {
      id: true,
      name: true,
      status: true,
    },
  },
  assignee: {
    select: {
      id: true,
      fullName: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      fullName: true,
    },
  },
} satisfies Prisma.TaskInclude;

export type TaskWithRelations = Prisma.TaskGetPayload<{
  include: typeof TASK_INCLUDE;
}>;

export function mapTaskToDto(task: TaskWithRelations): TaskDto {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : null,
    assignee: task.assignee
      ? {
          id: task.assignee.id,
          fullName: task.assignee.fullName,
        }
      : null,
    createdBy: {
      id: task.createdBy.id,
      fullName: task.createdBy.fullName,
    },
    project: {
      id: task.project.id,
      name: task.project.name,
    },
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}
