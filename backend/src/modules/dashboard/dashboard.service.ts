
import { Injectable } from '@nestjs/common';
import {
  Prisma,
  ProjectStatus,
  TaskStatus,
} from '@prisma/client';
import type { AuthUser } from '../../common/types/auth-user.type';
import { PrismaService } from '../../prisma/prisma.service';
import {
  DashboardResponseDto,
  DashboardTaskDto,
} from './dto/dashboard-response.dto';

const RECENT_TASK_INCLUDE = {
  project: {
    select: {
      id: true,
      name: true,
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

type RecentTask = Prisma.TaskGetPayload<{
  include: typeof RECENT_TASK_INCLUDE;
}>;

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(
    authUser: AuthUser,
  ): Promise<DashboardResponseDto> {
    const activeProjectFilter: Prisma.TaskWhereInput = {
      project: {
        organizationId: authUser.organizationId,
        status: ProjectStatus.ACTIVE,
      },
    };

    const [
      projects,
      tasks,
      openTasks,
      assignedToMe,
      groupedTasks,
      recentTasks,
    ] = await Promise.all([
      this.prisma.project.count({
        where: {
          organizationId: authUser.organizationId,
          status: ProjectStatus.ACTIVE,
        },
      }),

      this.prisma.task.count({
        where: activeProjectFilter,
      }),

      this.prisma.task.count({
        where: {
          ...activeProjectFilter,
          status: { not: TaskStatus.DONE },
        },
      }),

      this.prisma.task.count({
        where: {
          ...activeProjectFilter,
          assigneeId: authUser.id,
          status: { not: TaskStatus.DONE },
        },
      }),

      this.prisma.task.groupBy({
        by: ['status'],
        where: activeProjectFilter,
        _count: {
          _all: true,
        },
      }),

      this.prisma.task.findMany({
        where: activeProjectFilter,
        include: RECENT_TASK_INCLUDE,
        orderBy: {
          updatedAt: 'desc',
        },
        take: 5,
      }),
    ]);

    const statusCounts: Record<TaskStatus, number> = {
      TODO: 0,
      IN_PROGRESS: 0,
      IN_REVIEW: 0,
      DONE: 0,
    };

    for (const group of groupedTasks) {
      statusCounts[group.status] = group._count._all;
    }

    return {
      totals: {
        projects,
        tasks,
        openTasks,
        assignedToMe,
      },
      tasksByStatus: statusCounts,
      recentTasks: recentTasks.map((task) =>
        this.mapRecentTask(task),
      ),
    };
  }

  private mapRecentTask(task: RecentTask): DashboardTaskDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.toISOString().slice(0, 10) ?? null,
      project: task.project,
      assignee: task.assignee,
      createdBy: task.createdBy,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }
}
