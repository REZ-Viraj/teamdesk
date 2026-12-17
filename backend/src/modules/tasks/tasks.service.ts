
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ProjectStatus, TaskPriority, Prisma } from '@prisma/client';
import { AuthUser } from '../../common/types/auth-user.type';
import { PrismaService } from '../../prisma/prisma.service';
import { ChangeTaskStatusDto } from './dto/change-task-status.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskDto } from './dto/task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import {
  canEditTask,
  canChangeTaskStatus,
  canDeleteTask,
} from './task-permissions';
import { mapTaskToDto, TASK_INCLUDE, TaskWithRelations } from './task.mapper';
import {
  createPaginatedResponse,
  getPaginationOptions,
  PaginatedResponse,
} from '../../common/dto/paginate';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async listTasks(
    projectId: string,
    query: ListTasksQueryDto,
    authUser: AuthUser,
  ): Promise<PaginatedResponse<TaskDto>> {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId: authUser.organizationId,
      },
      select: {
        id: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const where = this.buildTaskWhere(projectId, query);
    const { skip, take } = getPaginationOptions(query);

    const orderBy: Prisma.TaskOrderByWithRelationInput[] = [
      {
        [query.sortBy]:
          query.sortBy === 'dueDate'
            ? { sort: query.order, nulls: 'last' }
            : query.order,
      },
      { id: 'asc' },
    ];

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip,
        take,
        orderBy,
        include: TASK_INCLUDE,
      }),
      this.prisma.task.count({ where }),
    ]);

    return createPaginatedResponse(tasks.map(mapTaskToDto), total, query);
  }

  async createTask(
    projectId: string,
    authUser: AuthUser,
    dto: CreateTaskDto,
  ): Promise<TaskDto> {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId: authUser.organizationId,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    this.ensureProjectIsActive(project.status);

    if (dto.assigneeId) {
      await this.ensureActiveAssignee(dto.assigneeId, authUser.organizationId);
    }

    const task = await this.prisma.task.create({
      data: {
        projectId,
        title: dto.title,
        description: dto.description ?? null,
        priority: dto.priority ?? TaskPriority.MEDIUM,
        dueDate: this.parseDueDate(dto.dueDate),
        assigneeId: dto.assigneeId ?? null,
        createdById: authUser.id,
      },
      include: TASK_INCLUDE,
    });

    return mapTaskToDto(task);
  }

  async getTaskOrThrow(
    id: string,
    organizationId: string,
  ): Promise<TaskWithRelations> {
    const task = await this.prisma.task.findFirst({
      where: {
        id,
        project: {
          organizationId,
        },
      },
      include: TASK_INCLUDE,
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async getTask(id: string, organizationId: string): Promise<TaskDto> {
    const task = await this.getTaskOrThrow(id, organizationId);
    return mapTaskToDto(task);
  }

  async updateTask(
    id: string,
    authUser: AuthUser,
    dto: UpdateTaskDto,
  ): Promise<TaskDto> {
    const existingTask = await this.getTaskOrThrow(
      id,
      authUser.organizationId,
    );

    if (!canEditTask(authUser, existingTask)) {
      throw new ForbiddenException('You can only edit tasks you created');
    }

    this.ensureProjectIsActive(existingTask.project.status);

    if (dto.assigneeId) {
      await this.ensureActiveAssignee(
        dto.assigneeId,
        authUser.organizationId,
      );
    }

    const data: {
      title?: string;
      description?: string | null;
      priority?: TaskPriority;
      dueDate?: Date | null;
      assigneeId?: string | null;
    } = {};

    if (dto.title !== undefined) {
      data.title = dto.title;
    }

    if (dto.description !== undefined) {
      data.description = dto.description;
    }

    if (dto.priority !== undefined) {
      data.priority = dto.priority;
    }

    if (dto.dueDate !== undefined) {
      data.dueDate = this.parseDueDate(dto.dueDate);
    }

    if (dto.assigneeId !== undefined) {
      data.assigneeId = dto.assigneeId;
    }

    if (Object.keys(data).length === 0) {
      return mapTaskToDto(existingTask);
    }

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data,
      include: TASK_INCLUDE,
    });

    return mapTaskToDto(updatedTask);
  }

  async changeTaskStatus(
    id: string,
    authUser: AuthUser,
    dto: ChangeTaskStatusDto,
  ): Promise<TaskDto> {
    const existingTask = await this.getTaskOrThrow(
      id,
      authUser.organizationId,
    );

    if (!canChangeTaskStatus(authUser, existingTask)) {
      throw new ForbiddenException(
        'You can only change the status of tasks you created or are assigned to',
      );
    }

    this.ensureProjectIsActive(existingTask.project.status);

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        status: dto.status,
      },
      include: TASK_INCLUDE,
    });

    return mapTaskToDto(updatedTask);
  }

  async deleteTask(id: string, authUser: AuthUser): Promise<void> {
    const existingTask = await this.getTaskOrThrow(
      id,
      authUser.organizationId,
    );

    if (!canDeleteTask(authUser, existingTask)) {
      throw new ForbiddenException('You can only delete tasks you created');
    }

    this.ensureProjectIsActive(existingTask.project.status);

    await this.prisma.task.delete({
      where: { id },
    });
  }

  private buildTaskWhere(
    projectId: string,
    query: ListTasksQueryDto,
  ): Prisma.TaskWhereInput {
    const where: Prisma.TaskWhereInput = {
      projectId,
    };

    if (query.status) {
      where.status = query.status;
    }

    if (query.priority) {
      where.priority = query.priority;
    }

    if (query.assigneeId === 'unassigned') {
      where.assigneeId = null;
    } else if (query.assigneeId) {
      where.assigneeId = query.assigneeId;
    }

    if (query.q) {
      where.title = {
        contains: query.q,
        mode: 'insensitive',
      };
    }

    return where;
  }

  private ensureProjectIsActive(status: ProjectStatus): void {
    if (status === ProjectStatus.ARCHIVED) {
      throw new ConflictException('Project is archived');
    }
  }

  private async ensureActiveAssignee(
    assigneeId: string,
    organizationId: string,
  ): Promise<void> {
    const membership = await this.prisma.organizationMember.findFirst({
      where: {
        organizationId,
        userId: assigneeId,
        user: {
          isActive: true,
        },
      },
      select: {
        userId: true,
      },
    });

    if (!membership) {
      throw new UnprocessableEntityException(
        'Assignee must be an active member of your organization',
      );
    }
  }

  private parseDueDate(value?: string | null): Date | null {
    if (value == null) {
      return null;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      throw new UnprocessableEntityException(
        'dueDate must be a valid date in YYYY-MM-DD format',
      );
    }

    return date;
  }
}
