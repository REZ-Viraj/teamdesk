import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/types/auth-user.type';
import { PaginatedResponse } from '../../common/dto/paginate';
import { CreateProjectDto } from './dto/create-project.dto';
import { ListProjectsQueryDto } from './dto/list-projects-query.dto';
import { ProjectDto } from './dto/project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService } from './projects.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Projects')
@ApiExtraModels(ProjectDto)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'List projects in the current organization' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['ACTIVE', 'ARCHIVED', 'ALL'],
    description: 'Defaults to ACTIVE',
  })
  @ApiQuery({
    name: 'q',
    required: false,
    type: String,
    description: 'Case-insensitive project name search',
  })
  @ApiOkResponse({
    description: 'Paginated list of projects',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: getSchemaPath(ProjectDto) },
        },
        meta: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 10 },
            total: { type: 'number', example: 3 },
            totalPages: { type: 'number', example: 1 },
          },
        },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  listProjects(
    @CurrentUser() authUser: AuthUser,
    @Query() query: ListProjectsQueryDto,
  ): Promise<PaginatedResponse<ProjectDto>> {
    return this.projectsService.listProjects(authUser, query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a project',
    description: 'ADMIN-only endpoint.',
  })
  @ApiCreatedResponse({ type: ProjectDto })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiForbiddenResponse({ description: 'ADMIN role required' })
  @ApiConflictResponse({
    description: 'A project with this name already exists',
  })
  @Roles(Role.ADMIN)
  @Post()
  createProject(
    @CurrentUser() authUser: AuthUser,
    @Body() dto: CreateProjectDto,
  ): Promise<ProjectDto> {
    return this.projectsService.createProject(authUser, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get project details' })
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOkResponse({ type: ProjectDto })
  @ApiBadRequestResponse({ description: 'Invalid project UUID' })
  @ApiNotFoundResponse({ description: 'Project not found' })
  getProject(
    @CurrentUser() authUser: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<ProjectDto> {
    return this.projectsService.getProject(authUser, id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a project',
    description: 'ADMIN-only endpoint. Archived projects cannot be updated.',
  })
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOkResponse({ type: ProjectDto })
  @ApiBadRequestResponse({ description: 'Invalid UUID or request body' })
  @ApiForbiddenResponse({ description: 'ADMIN role required' })
  @ApiNotFoundResponse({ description: 'Project not found' })
  @ApiConflictResponse({
    description:
      'A project with this name already exists, or the project is archived',
  })
  @Roles(Role.ADMIN)
  @Patch(':id')
  updateProject(
    @CurrentUser() authUser: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectDto> {
    return this.projectsService.updateProject(authUser, id, dto);
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Archive a project',
    description: 'ADMIN-only endpoint. Idempotent.',
  })
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOkResponse({ type: ProjectDto, description: 'Archived project' })
  @ApiBadRequestResponse({ description: 'Invalid project UUID' })
  @ApiForbiddenResponse({ description: 'ADMIN role required' })
  @ApiNotFoundResponse({ description: 'Project not found' })
  @Roles(Role.ADMIN)
  @Post(':id/archive')
  archiveProject(
    @CurrentUser() authUser: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<ProjectDto> {
    return this.projectsService.archiveProject(authUser, id);
  }

  @Post(':id/unarchive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Unarchive a project',
    description: 'ADMIN-only endpoint. Idempotent.',
  })
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOkResponse({ type: ProjectDto, description: 'Active project' })
  @ApiBadRequestResponse({ description: 'Invalid project UUID' })
  @ApiForbiddenResponse({ description: 'ADMIN role required' })
  @ApiNotFoundResponse({ description: 'Project not found' })
  @Roles(Role.ADMIN)
  @Post(':id/unarchive')
  unarchiveProject(
    @CurrentUser() authUser: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<ProjectDto> {
    return this.projectsService.unarchiveProject(authUser, id);
  }
}
