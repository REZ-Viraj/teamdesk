import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ProjectStatus } from '@prisma/client';
import type { AuthUser } from '../../common/types/auth-user.type';
import { PrismaService } from '../../prisma/prisma.service';
import { ChangeTaskStatusDto } from './dto/change-task-status.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskWithRelations } from './task.mapper';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;

  const prismaMock = {
    project: {
      findFirst: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
    task: {
      findFirst: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      update: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      delete: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
    organizationMember: {
      findFirst: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
  };

  const activeProjectStatus = 'ACTIVE' as ProjectStatus;

  const createUser = (
    id: string,
    role: AuthUser['role'] = 'MEMBER',
  ): AuthUser => ({
    id,
    email: `${id}@example.com`,
    fullName: 'Test User',
    organizationId: 'organization-1',
    role,
  });

  const createTask = (
    overrides: Partial<TaskWithRelations> = {},
  ): TaskWithRelations => ({
    id: 'task-1',
    title: 'Test task',
    description: null,
    status: 'TODO' as TaskWithRelations['status'],
    priority: 'MEDIUM' as TaskWithRelations['priority'],
    dueDate: null,
    projectId: 'project-1',
    assigneeId: 'assignee-1',
    createdById: 'creator-1',
    createdAt: new Date('2026-12-01T10:00:00.000Z'),
    updatedAt: new Date('2026-12-01T10:00:00.000Z'),
    project: {
      id: 'project-1',
      name: 'Test project',
      status: activeProjectStatus,
    },
    assignee: {
      id: 'assignee-1',
      fullName: 'Assignee User',
    },
    createdBy: {
      id: 'creator-1',
      fullName: 'Creator User',
    },
    ...overrides,
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('rejects task creation when the assignee is not an active organization member', async () => {
    const user = createUser('creator-1');

    prismaMock.project.findFirst.mockResolvedValue({
      id: 'project-1',
      status: activeProjectStatus,
    });

    prismaMock.organizationMember.findFirst.mockResolvedValue(null);

    const dto: CreateTaskDto = {
      title: 'New task',
      assigneeId: 'external-user',
    };

    await expect(service.createTask('project-1', user, dto)).rejects.toThrow(
      new UnprocessableEntityException(
        'Assignee must be an active member of your organization',
      ),
    );

    expect(prismaMock.task.create).not.toHaveBeenCalled();
  });

  it('rejects editing a task when its project is archived', async () => {
    const user = createUser('creator-1');

    prismaMock.task.findFirst.mockResolvedValue(
      createTask({
        project: {
          id: 'project-1',
          name: 'Archived project',
          status: ProjectStatus.ARCHIVED,
        },
      }),
    );

    await expect(
      service.updateTask('task-1', user, { title: 'Updated title' }),
    ).rejects.toThrow(new ConflictException('Project is archived'));

    expect(prismaMock.task.update).not.toHaveBeenCalled();
  });

  it('returns not found when reading a task from another organization', async () => {
    const organizationId = 'organization-2';

    prismaMock.task.findFirst.mockResolvedValue(null);

    await expect(service.getTask('task-1', organizationId)).rejects.toThrow(
      new NotFoundException('Task not found'),
    );
  });

  it('rejects task editing by a MEMBER who did not create the task', async () => {
    const user = createUser('other-member');

    prismaMock.task.findFirst.mockResolvedValue(createTask());

    await expect(
      service.updateTask('task-1', user, { title: 'Updated title' }),
    ).rejects.toThrow(
      new ForbiddenException('You can only edit tasks you created'),
    );

    expect(prismaMock.task.update).not.toHaveBeenCalled();
  });

  it('allows an assignee who did not create the task to change its status', async () => {
    const user = createUser('assignee-1');
    const existingTask = createTask();

    prismaMock.task.findFirst.mockResolvedValue(existingTask);
    prismaMock.task.update.mockResolvedValue(existingTask);

    const dto: ChangeTaskStatusDto = {
      status: 'IN_PROGRESS' as ChangeTaskStatusDto['status'],
    };

    await expect(
      service.changeTaskStatus('task-1', user, dto),
    ).resolves.toMatchObject({
      id: 'task-1',
    });

    expect(prismaMock.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'task-1' },
        data: { status: dto.status },
      }),
    );
  });

  it('allows a MEMBER to delete a task they created', async () => {
    const user = createUser('creator-1');

    prismaMock.task.findFirst.mockResolvedValue(createTask());
    prismaMock.task.delete.mockResolvedValue({ id: 'task-1' });

    await expect(service.deleteTask('task-1', user)).resolves.toBeUndefined();

    expect(prismaMock.task.delete).toHaveBeenCalledWith({
      where: { id: 'task-1' },
    });
  });

  it('rejects task deletion by a MEMBER who did not create the task', async () => {
    const user = createUser('other-member');

    prismaMock.task.findFirst.mockResolvedValue(createTask());

    await expect(service.deleteTask('task-1', user)).rejects.toThrow(
      new ForbiddenException('You can only delete tasks you created'),
    );

    expect(prismaMock.task.delete).not.toHaveBeenCalled();
  });

  it('allows an ADMIN to delete a task they did not create', async () => {
    const admin = createUser('admin-1', 'ADMIN');

    prismaMock.task.findFirst.mockResolvedValue(createTask());
    prismaMock.task.delete.mockResolvedValue({ id: 'task-1' });

    await expect(service.deleteTask('task-1', admin)).resolves.toBeUndefined();

    expect(prismaMock.task.delete).toHaveBeenCalledWith({
      where: { id: 'task-1' },
    });
  });
});
