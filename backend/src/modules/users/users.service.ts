import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TaskStatus } from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service';
import {
  createPaginatedResponse,
  getPaginationOptions,
  PaginatedResponse,
} from '../../common/dto/paginate';

import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UserDetailDto, UserDto } from './dto/user.dto';
import { mapUserToDto } from './user.mapper';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // GET /api/v1/users
  async findAll(
    organizationId: string,
    query: ListUsersQueryDto,
  ): Promise<PaginatedResponse<UserDto>> {
    // Build user filters without overwriting existing conditions.
    const userFilters: Prisma.UserWhereInput = {};

    if (query.isActive !== undefined) {
      userFilters.isActive = query.isActive;
    }

    if (query.q) {
      userFilters.OR = [
        {
          fullName: {
            contains: query.q,
            mode: 'insensitive',
          },
        },
        {
          email: {
            contains: query.q,
            mode: 'insensitive',
          },
        },
      ];
    }

    // Always restrict results to the caller's organization.
    const where: Prisma.OrganizationMemberWhereInput = {
      organizationId,
      ...(Object.keys(userFilters).length > 0 ? { user: userFilters } : {}),
    };

    const { skip, take } = getPaginationOptions(query);

    // Fetch members and total count together.
    const [memberships, total] = await this.prisma.$transaction([
      this.prisma.organizationMember.findMany({
        where,
        select: {
          id: true,
          organizationId: true,
          userId: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
              isActive: true,
            },
          },
        },
        orderBy: {
          user: {
            fullName: 'asc',
          },
        },
        skip,
        take,
      }),

      this.prisma.organizationMember.count({
        where,
      }),
    ]);

    const data: UserDto[] = memberships.map(mapUserToDto);

    return createPaginatedResponse(data, total, query);
  }

  // GET /api/v1/users/:id
  async findOne(
    organizationId: string,
    userId: string,
  ): Promise<UserDetailDto> {
    // Find the member only inside the caller's organization.
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
      select: {
        id: true,
        organizationId: true,
        userId: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            isActive: true,
          },
        },
      },
    });

    if (!membership) {
      throw new NotFoundException('User not found');
    }

    // Count unfinished tasks belonging to this organization.
    const openTaskCount = await this.prisma.task.count({
      where: {
        assigneeId: userId,
        status: {
          not: TaskStatus.DONE,
        },
        project: {
          organizationId,
        },
      },
    });

    return {
      ...mapUserToDto(membership),
      openTaskCount,
    };
  }
}
