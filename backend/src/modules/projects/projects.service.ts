import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProjectStatus } from '@prisma/client';
import type { AuthUser } from '../../common/types/auth-user.type';
import {
  createPaginatedResponse,
  getPaginationOptions,
} from '../../common/dto/paginate';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { ListProjectsQueryDto } from './dto/list-projects-query.dto';
import { ProjectDto } from './dto/project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import {
  mapProjectToDto,
  PROJECT_INCLUDE,
  ProjectWithRelations,
} from './projects.mapper';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async listProjects(authUser: AuthUser, query: ListProjectsQueryDto) {
    const where: Prisma.ProjectWhereInput = {
      organizationId: authUser.organizationId,
      ...(query.status === 'ALL'
        ? {}
        : { status: query.status as ProjectStatus }),
      ...(query.q
        ? {
            name: {
              contains: query.q,
              mode: 'insensitive',
            },
          }
        : {}),
    };

    const projectsPromise: Promise<ProjectWithRelations[]> =
      this.prisma.project.findMany({
        where,
        include: PROJECT_INCLUDE,
        orderBy: { createdAt: 'desc' },
        ...getPaginationOptions(query),
      });

    const totalPromise = this.prisma.project.count({ where });

    const [projects, total] = await Promise.all([
      projectsPromise,
      totalPromise,
    ]);

    return createPaginatedResponse(projects.map(mapProjectToDto), total, query);
  }

  async createProject(
    authUser: AuthUser,
    dto: CreateProjectDto,
  ): Promise<ProjectDto> {
    await this.ensureUniqueName(dto.name, authUser.organizationId);

    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        description: dto.description ?? null,
        organizationId: authUser.organizationId,
        createdById: authUser.id,
      },
      include: PROJECT_INCLUDE,
    });

    return mapProjectToDto(project);
  }

  async getProject(authUser: AuthUser, id: string): Promise<ProjectDto> {
    const project = await this.getProjectOrThrow(id, authUser.organizationId);

    return mapProjectToDto(project);
  }

  async updateProject(
    authUser: AuthUser,
    id: string,
    dto: UpdateProjectDto,
  ): Promise<ProjectDto> {
    const project = await this.getProjectOrThrow(id, authUser.organizationId);

    if (project.status === ProjectStatus.ARCHIVED) {
      throw new ConflictException('Project is archived');
    }

    const hasName = dto.name !== undefined;
    const hasDescription = dto.description !== undefined;

    if (!hasName && !hasDescription) {
      return mapProjectToDto(project);
    }

    if (dto.name !== undefined) {
      await this.ensureUniqueName(
        dto.name,
        authUser.organizationId,
        project.id,
      );
    }

    const updatedProject = await this.prisma.project.update({
      where: {
        id: project.id,
        organizationId: authUser.organizationId,
      },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
      },
      include: PROJECT_INCLUDE,
    });

    return mapProjectToDto(updatedProject);
  }

  async archiveProject(authUser: AuthUser, id: string): Promise<ProjectDto> {
    return this.changeProjectStatus(
      id,
      authUser.organizationId,
      ProjectStatus.ARCHIVED,
    );
  }

  async unarchiveProject(authUser: AuthUser, id: string): Promise<ProjectDto> {
    return this.changeProjectStatus(
      id,
      authUser.organizationId,
      ProjectStatus.ACTIVE,
    );
  }

  private async changeProjectStatus(
    id: string,
    organizationId: string,
    status: ProjectStatus,
  ): Promise<ProjectDto> {
    const project = await this.getProjectOrThrow(id, organizationId);

    if (project.status === status) {
      return mapProjectToDto(project);
    }

    const updatedProject = await this.prisma.project.update({
      where: {
        id: project.id,
        organizationId,
      },
      data: { status },
      include: PROJECT_INCLUDE,
    });

    return mapProjectToDto(updatedProject);
  }

  private async getProjectOrThrow(
    id: string,
    organizationId: string,
  ): Promise<ProjectWithRelations> {
    const project = await this.prisma.project.findFirst({
      where: {
        id,
        organizationId,
      },
      include: PROJECT_INCLUDE,
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  private async ensureUniqueName(
    name: string,
    organizationId: string,
    excludeProjectId?: string,
  ): Promise<void> {
    const existingProject = await this.prisma.project.findFirst({
      where: {
        organizationId,
        name: {
          equals: name,
          mode: 'insensitive',
        },
        ...(excludeProjectId ? { NOT: { id: excludeProjectId } } : {}),
      },
      select: { id: true },
    });

    if (existingProject) {
      throw new ConflictException('A project with this name already exists');
    }
  }
}
