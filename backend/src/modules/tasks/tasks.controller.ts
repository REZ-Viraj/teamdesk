
import {
  Body,
  Controller,
  Delete,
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
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/types/auth-user.type';
import { ChangeTaskStatusDto } from './dto/change-task-status.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskDto } from './dto/task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import { PaginatedResponse } from '../../common/dto/paginate';

@ApiTags('Tasks')
@ApiCookieAuth()
@Controller()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'List tasks in a project with filters and pagination',
  })
  @ApiParam({ name: 'projectId', type: String })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'],
  })
  @ApiQuery({
    name: 'priority',
    required: false,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
  })
  @ApiQuery({
    name: 'assigneeId',
    required: false,
    description: 'Assignee UUID or "unassigned"',
  })
  @ApiQuery({ name: 'q', required: false, type: String, maxLength: 100 })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['createdAt', 'updatedAt', 'dueDate', 'priority'],
    example: 'updatedAt',
  })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: ['asc', 'desc'],
    example: 'desc',
  })
  @ApiOkResponse({ description: 'Paginated list of tasks' })
  @ApiBadRequestResponse({
    description: 'Invalid query parameters or project UUID',
  })
  @ApiNotFoundResponse({ description: 'Project not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  listTasks(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Query() query: ListTasksQueryDto,
    @CurrentUser() authUser: AuthUser,
  ): Promise<PaginatedResponse<TaskDto>> {
    return this.tasksService.listTasks(projectId, query, authUser);
  }

  @Post('projects/:projectId/tasks')
  @ApiOperation({ summary: 'Create a task in a project' })
  @ApiParam({ name: 'projectId', type: String })
  @ApiCreatedResponse({ type: TaskDto })
  @ApiBadRequestResponse({ description: 'Invalid request or UUID' })
  @ApiNotFoundResponse({ description: 'Project not found' })
  @ApiConflictResponse({ description: 'Project is archived' })
  @ApiUnprocessableEntityResponse({
    description: 'Assignee must be an active member of your organization',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  createTask(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateTaskDto,
    @CurrentUser() authUser: AuthUser,
  ): Promise<TaskDto> {
    return this.tasksService.createTask(projectId, authUser, dto);
  }

  @Get('tasks/:id')
  @ApiOperation({ summary: 'Get a task by ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: TaskDto })
  @ApiNotFoundResponse({ description: 'Task not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  getTask(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() authUser: AuthUser,
  ): Promise<TaskDto> {
    return this.tasksService.getTask(id, authUser.organizationId);
  }

  @Patch('tasks/:id')
  @ApiOperation({ summary: 'Update a task' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: TaskDto })
  @ApiBadRequestResponse({ description: 'Invalid request or UUID' })
  @ApiForbiddenResponse({
    description: 'You do not have permission to update this task',
  })
  @ApiNotFoundResponse({ description: 'Task not found' })
  @ApiConflictResponse({ description: 'Project is archived' })
  @ApiUnprocessableEntityResponse({
    description: 'Assignee must be an active member of your organization',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() authUser: AuthUser,
  ): Promise<TaskDto> {
    return this.tasksService.updateTask(id, authUser, dto);
  }

  @Patch('tasks/:id/status')
  @ApiOperation({ summary: 'Change task status' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: TaskDto })
  @ApiBadRequestResponse({ description: 'Invalid request or UUID' })
  @ApiForbiddenResponse({
    description: 'You do not have permission to change this task status',
  })
  @ApiNotFoundResponse({ description: 'Task not found' })
  @ApiConflictResponse({ description: 'Project is archived' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  changeTaskStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeTaskStatusDto,
    @CurrentUser() authUser: AuthUser,
  ): Promise<TaskDto> {
    return this.tasksService.changeTaskStatus(id, authUser, dto);
  }

  @Delete('tasks/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a task' })
  @ApiParam({ name: 'id', type: String })
  @ApiNoContentResponse({ description: 'Task deleted successfully' })
  @ApiForbiddenResponse({
    description: 'You do not have permission to delete this task',
  })
  @ApiNotFoundResponse({ description: 'Task not found' })
  @ApiConflictResponse({ description: 'Project is archived' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async deleteTask(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() authUser: AuthUser,
  ): Promise<void> {
    await this.tasksService.deleteTask(id, authUser);
  }
}
