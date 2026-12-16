import { jest } from '@jest/globals';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../../common/types/auth-user.type';
import { DashboardService } from './dashboard.service';

type AsyncMock<T> = jest.Mock<() => Promise<T>>;

describe('DashboardService', () => {
  let service: DashboardService;

  let prisma: {
    project: {
      count: AsyncMock<number>;
    };
    task: {
      count: AsyncMock<number>;
      groupBy: AsyncMock<{ status: string; _count: { _all: number } }[]>;
      findMany: AsyncMock<unknown[]>;
    };
  };

  const authUser: AuthUser = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'admin@acme.test',
    fullName: 'Alice Admin',
    organizationId: '650e8400-e29b-41d4-a716-446655440000',
    role: 'ADMIN',
  };

  beforeEach(() => {
    prisma = {
      project: {
        count: jest.fn<() => Promise<number>>().mockResolvedValue(3),
      },
      task: {
        count: jest
          .fn<() => Promise<number>>()
          .mockResolvedValueOnce(28)
          .mockResolvedValueOnce(23)
          .mockResolvedValueOnce(4),
        groupBy: jest
          .fn<() => Promise<{ status: string; _count: { _all: number } }[]>>()
          .mockResolvedValue([
            { status: 'TODO', _count: { _all: 14 } },
            { status: 'IN_PROGRESS', _count: { _all: 5 } },
            { status: 'IN_REVIEW', _count: { _all: 4 } },
            { status: 'DONE', _count: { _all: 5 } },
          ]),
        findMany: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
      },
    };

    service = new DashboardService(prisma as unknown as PrismaService);
  });

  it('should return dashboard totals and task status counts', async () => {
    const result = await service.getDashboard(authUser);

    expect(result.totals).toEqual({
      projects: 3,
      tasks: 28,
      openTasks: 23,
      assignedToMe: 4,
    });

    expect(result.tasksByStatus).toEqual({
      TODO: 14,
      IN_PROGRESS: 5,
      IN_REVIEW: 4,
      DONE: 5,
    });

    expect(result.recentTasks).toEqual([]);
  });

  it('should filter dashboard queries by the current organization', async () => {
    await service.getDashboard(authUser);

    expect(prisma.project.count).toHaveBeenCalledWith({
      where: {
        organizationId: authUser.organizationId,
        status: 'ACTIVE',
      },
    });

    expect(prisma.task.groupBy).toHaveBeenCalledWith({
      by: ['status'],
      where: {
        project: {
          organizationId: authUser.organizationId,
          status: 'ACTIVE',
        },
      },
      _count: {
        _all: true,
      },
    });
  });

  it('should filter assigned tasks by the current user', async () => {
    await service.getDashboard(authUser);

    expect(prisma.task.count).toHaveBeenNthCalledWith(3, {
      where: {
        project: {
          organizationId: authUser.organizationId,
          status: 'ACTIVE',
        },
        assigneeId: authUser.id,
        status: {
          not: 'DONE',
        },
      },
    });
  });

  it('should always return all status keys when there are no tasks', async () => {
    prisma.project.count.mockResolvedValue(0);

    prisma.task.count.mockReset().mockResolvedValue(0);

    prisma.task.groupBy.mockResolvedValue([]);

    const result = await service.getDashboard(authUser);

    expect(result.totals).toEqual({
      projects: 0,
      tasks: 0,
      openTasks: 0,
      assignedToMe: 0,
    });

    expect(result.tasksByStatus).toEqual({
      TODO: 0,
      IN_PROGRESS: 0,
      IN_REVIEW: 0,
      DONE: 0,
    });

    expect(result.recentTasks).toEqual([]);
  });

  it('should request at most five recent tasks ordered by updatedAt descending', async () => {
    await service.getDashboard(authUser);

    expect(prisma.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: {
          updatedAt: 'desc',
        },
        take: 5,
      }),
    );
  });
});
