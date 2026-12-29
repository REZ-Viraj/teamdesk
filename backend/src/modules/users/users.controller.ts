import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import type { AuthUser } from '../../common/types/auth-user.type';

import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserDetailDto, UserDto } from './dto/user.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiCookieAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /api/v1/users
  @Get()
  @ApiOperation({ summary: 'List organization members' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'q', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiOkResponse({ description: 'Paginated list of organization members' })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  findAll(@CurrentUser() user: AuthUser, @Query() query: ListUsersQueryDto) {
    return this.usersService.findAll(user.organizationId, query);
  }

  // GET /api/v1/users/:id
  @Get(':id')
  @ApiOperation({ summary: 'Get organization member details' })
  @ApiParam({ name: 'id', description: 'User UUID', format: 'uuid' })
  @ApiOkResponse({ description: 'Member details', type: UserDetailDto })
  @ApiBadRequestResponse({ description: 'Invalid user UUID' })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.usersService.findOne(user.organizationId, id);
  }

  // POST /api/v1/users
  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Add a member to the organization' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({
    description: 'Member created or added to the organization',
    type: UserDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid member details' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({
    description: 'Only administrators can perform this action',
  })
  @ApiConflictResponse({
    description: 'User is already a member of this organization',
  })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateUserDto) {
    return this.usersService.create(user.organizationId, dto);
  }

  // PATCH /api/v1/users/:id
  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update an organization member' })
  @ApiParam({ name: 'id', description: 'User UUID', format: 'uuid' })
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({
    description: 'Member updated',
    type: UserDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid UUID or request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({
    description: 'Only administrators can perform this action',
  })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiConflictResponse({
    description:
      'Cannot change own role/status or remove the organization’s last active admin',
  })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(user.organizationId, user.id, id, dto);
  }
}
