
import { jest } from '@jest/globals';
import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ProjectStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../../common/types/auth-user.type';
import { TasksService } from '../tasks/tasks.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import { CommentsService } from './comments.service';

type AsyncMock<T> = jest.Mock<() => Promise<T>>;

describe('CommentsService', () => {
  let service: CommentsService;

  const user: AuthUser = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'member@teamdesk.test',
    fullName: 'Test Member',
    organizationId: '650e8400-e29b-41d4-a716-446655440000',
    role: 'MEMBER',
  };

  const taskId = '750e8400-e29b-41d4-a716-446655440000';
  const commentId = '850e8400-e29b-41d4-a716-446655440000';

  const task: {
    id: string;
    project: {
      id: string;
      name: string;
      status: ProjectStatus;
    };
  } = {
    id: taskId,
    project: {
      id: '950e8400-e29b-41d4-a716-446655440000',
      name: 'Test Project',
      status: ProjectStatus.ACTIVE,
    },
  };

  const comment = {
    id: commentId,
    taskId,
    authorId: user.id,
    body: 'Test comment',
    createdAt: new Date('2026-12-16T10:00:00.000Z'),
    updatedAt: new Date('2026-12-16T10:00:00.000Z'),
    author: {
      id: user.id,
      fullName: user.fullName,
    },
  };

  type CommentLookup = {
    id: string;
    authorId: string;
    task: {
      project: {
        status: ProjectStatus;
      };
    };
  } | null;

  let prisma: {
    comment: {
      findMany: AsyncMock<(typeof comment)[]>;
      count: AsyncMock<number>;
      create: AsyncMock<typeof comment>;
      findFirst: AsyncMock<CommentLookup>;
      delete: AsyncMock<typeof comment>;
    };
  };

  let tasksService: {
    getTaskOrThrow: AsyncMock<typeof task>;
  };

  beforeEach(() => {
    prisma = {
      comment: {
        findMany: jest
          .fn<() => Promise<(typeof comment)[]>>()
          .mockResolvedValue([]),
        count: jest.fn<() => Promise<number>>().mockResolvedValue(0),
        create: jest
          .fn<() => Promise<typeof comment>>()
          .mockResolvedValue(comment),
        findFirst: jest
          .fn<() => Promise<CommentLookup>>()
          .mockResolvedValue(null),
        delete: jest
          .fn<() => Promise<typeof comment>>()
          .mockResolvedValue(comment),
      },
    };

    tasksService = {
      getTaskOrThrow: jest
        .fn<() => Promise<typeof task>>()
        .mockResolvedValue(task),
    };

    service = new CommentsService(
      prisma as unknown as PrismaService,
      tasksService as unknown as TasksService,
    );
  });

  describe('listComments', () => {
    it('should list comments oldest first with pagination', async () => {
      const query = {
        page: 1,
        limit: 20,
      } as ListCommentsQueryDto;

      prisma.comment.findMany.mockResolvedValue([comment]);
      prisma.comment.count.mockResolvedValue(1);

      const result = await service.listComments(taskId, user, query);

      expect(tasksService.getTaskOrThrow).toHaveBeenCalledWith(
        taskId,
        user.organizationId,
      );

      expect(prisma.comment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { taskId },
          orderBy: { createdAt: 'asc' },
          skip: 0,
          take: 20,
        }),
      );

      expect(result.data[0]).toEqual({
        id: commentId,
        taskId,
        body: 'Test comment',
        author: {
          id: user.id,
          fullName: user.fullName,
        },
        createdAt: comment.createdAt.toISOString(),
        updatedAt: comment.updatedAt.toISOString(),
      });

      expect(result.meta).toEqual({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });
    });
  });

  describe('createComment', () => {
    it('should create a comment using the authenticated user as author', async () => {
      const dto: CreateCommentDto = {
        body: 'Test comment',
      };

      prisma.comment.create.mockResolvedValue(comment);

      const result = await service.createComment(taskId, user, dto);

      expect(tasksService.getTaskOrThrow).toHaveBeenCalledWith(
        taskId,
        user.organizationId,
      );

      expect(prisma.comment.create).toHaveBeenCalledWith({
        data: {
          taskId,
          authorId: user.id,
          body: dto.body,
        },
        include: expect.any(Object),
      });

      expect(result.author.id).toBe(user.id);
    });

    it('should reject comment creation in an archived project', async () => {
      tasksService.getTaskOrThrow.mockResolvedValue({
        ...task,
        project: {
          ...task.project,
          status: ProjectStatus.ARCHIVED,
        },
      });

      await expect(
        service.createComment(taskId, user, { body: 'Test comment' }),
      ).rejects.toThrow(new ConflictException('Project is archived'));

      expect(prisma.comment.create).not.toHaveBeenCalled();
    });
  });

  describe('deleteComment', () => {
    it('should delete a comment belonging to the current organization', async () => {
      prisma.comment.findFirst.mockResolvedValue({
        id: commentId,
        authorId: user.id,
        task: {
          project: {
            status: ProjectStatus.ACTIVE,
          },
        },
      });

      prisma.comment.delete.mockResolvedValue(comment);

      await expect(
        service.deleteComment(commentId, user),
      ).resolves.toBeUndefined();

      expect(prisma.comment.findFirst).toHaveBeenCalledWith({
        where: {
          id: commentId,
          task: {
            project: {
              organizationId: user.organizationId,
            },
          },
        },
        select: {
          id: true,
          authorId: true,
          task: {
            select: {
              project: {
                select: {
                  status: true,
                },
              },
            },
          },
        },
      });

      expect(prisma.comment.delete).toHaveBeenCalledWith({
        where: { id: commentId },
      });
    });

    it('should return 404 when the comment is outside the organization', async () => {
      prisma.comment.findFirst.mockResolvedValue(null);

      await expect(service.deleteComment(commentId, user)).rejects.toThrow(
        new NotFoundException('Comment not found'),
      );

      expect(prisma.comment.delete).not.toHaveBeenCalled();
    });

    it('should reject deletion when the project is archived', async () => {
      prisma.comment.findFirst.mockResolvedValue({
        id: commentId,
        authorId: user.id,
        task: {
          project: {
            status: ProjectStatus.ARCHIVED,
          },
        },
      });

      await expect(service.deleteComment(commentId, user)).rejects.toThrow(
        new ConflictException('Project is archived'),
      );

      expect(prisma.comment.delete).not.toHaveBeenCalled();
    });
  });
});
