
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/types/auth-user.type';
import { PaginatedResponse } from '../../common/dto/paginate';
import { CommentDto } from './dto/comment.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import { CommentsService } from './comments.service';

@ApiTags('Comments')
@ApiCookieAuth()
@ApiExtraModels(CommentDto)
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('tasks/:taskId/comments')
  @ApiOperation({ summary: 'List comments for a task' })
  @ApiParam({ name: 'taskId', description: 'Task UUID' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiOkResponse({
    description: 'Paginated comments, oldest first',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: getSchemaPath(CommentDto) },
        },
        meta: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 20 },
            total: { type: 'number', example: 5 },
            totalPages: { type: 'number', example: 1 },
          },
        },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid task UUID or query' })
  @ApiNotFoundResponse({ description: 'Task not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  listComments(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @CurrentUser() authUser: AuthUser,
    @Query() query: ListCommentsQueryDto,
  ): Promise<PaginatedResponse<CommentDto>> {
    return this.commentsService.listComments(taskId, authUser, query);
  }

  @Post('tasks/:taskId/comments')
  @ApiOperation({ summary: 'Add a comment to a task' })
  @ApiParam({ name: 'taskId', description: 'Task UUID' })
  @ApiCreatedResponse({ type: CommentDto })
  @ApiBadRequestResponse({ description: 'Invalid task UUID or comment body' })
  @ApiNotFoundResponse({ description: 'Task not found' })
  @ApiConflictResponse({ description: 'Project is archived' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  createComment(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @CurrentUser() authUser: AuthUser,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentDto> {
    return this.commentsService.createComment(taskId, authUser, dto);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiParam({ name: 'id', description: 'Comment UUID' })
  @ApiNoContentResponse({ description: 'Comment deleted successfully' })
  @ApiForbiddenResponse({
    description: 'You do not have permission to delete this comment',
  })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  @ApiConflictResponse({ description: 'Project is archived' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async deleteComment(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() authUser: AuthUser,
  ): Promise<void> {
    await this.commentsService.deleteComment(id, authUser);
  }
}
