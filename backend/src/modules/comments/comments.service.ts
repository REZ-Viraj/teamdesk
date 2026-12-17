
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProjectStatus } from '@prisma/client';
import type { AuthUser } from '../../common/types/auth-user.type';
import {
  createPaginatedResponse,
  getPaginationOptions,
  PaginatedResponse,
} from '../../common/dto/paginate';
import { PrismaService } from '../../prisma/prisma.service';
import { TasksService } from '../tasks/tasks.service';
import { canDeleteComment } from '../tasks/task-permissions';
import { CommentDto } from './dto/comment.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import {
  COMMENT_INCLUDE,
  CommentWithRelations,
  mapCommentToDto,
} from './comment.mapper';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tasksService: TasksService,
  ) {}

  async listComments(
    taskId: string,
    authUser: AuthUser,
    query: ListCommentsQueryDto,
  ): Promise<PaginatedResponse<CommentDto>> {
    // Verify that the task belongs to the current organization.
    // Listing comments is allowed even if the project is archived.
    await this.tasksService.getTaskOrThrow(taskId, authUser.organizationId);

    const where = { taskId };

    const commentsPromise: Promise<CommentWithRelations[]> =
      this.prisma.comment.findMany({
        where,
        include: COMMENT_INCLUDE,
        orderBy: { createdAt: 'asc' },
        ...getPaginationOptions(query),
      });

    const totalPromise = this.prisma.comment.count({ where });

    const [comments, total] = await Promise.all([
      commentsPromise,
      totalPromise,
    ]);

    return createPaginatedResponse(comments.map(mapCommentToDto), total, query);
  }

  async createComment(
    taskId: string,
    authUser: AuthUser,
    dto: CreateCommentDto,
  ): Promise<CommentDto> {
    const task = await this.tasksService.getTaskOrThrow(
      taskId,
      authUser.organizationId,
    );

    this.ensureProjectIsActive(task.project.status);

    const comment = await this.prisma.comment.create({
      data: {
        taskId,
        authorId: authUser.id,
        body: dto.body,
      },
      include: COMMENT_INCLUDE,
    });

    return mapCommentToDto(comment);
  }

  async deleteComment(id: string, authUser: AuthUser): Promise<void> {
    const comment = await this.prisma.comment.findFirst({
      where: {
        id,
        task: {
          project: {
            organizationId: authUser.organizationId,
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

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (!canDeleteComment(authUser, comment)) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    this.ensureProjectIsActive(comment.task.project.status);

    await this.prisma.comment.delete({
      where: { id: comment.id },
    });
  }

  private ensureProjectIsActive(status: ProjectStatus): void {
    if (status === ProjectStatus.ARCHIVED) {
      throw new ConflictException('Project is archived');
    }
  }
}
