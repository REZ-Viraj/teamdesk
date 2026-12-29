import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../../prisma/prisma.service';
import {
  createPaginatedResponse,
  getPaginationOptions,
  PaginatedResponse,
} from '../../common/dto/paginate';

import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserDetailDto, UserDto } from './dto/user.dto';
import { mapUserToDto } from './user.mapper';

const BCRYPT_ROUNDS = 12;

const membershipSelect = {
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
} satisfies Prisma.OrganizationMemberSelect;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // GET /api/v1/users
  async findAll(
    organizationId: string,
    query: ListUsersQueryDto,
  ): Promise<PaginatedResponse<UserDto>> {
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

    const where: Prisma.OrganizationMemberWhereInput = {
      organizationId,
      ...(Object.keys(userFilters).length > 0 ? { user: userFilters } : {}),
    };

    const { skip, take } = getPaginationOptions(query);

    const [memberships, total] = await this.prisma.$transaction([
      this.prisma.organizationMember.findMany({
        where,
        select: membershipSelect,
        orderBy: {
          user: {
            fullName: 'asc',
          },
        },
        skip,
        take,
      }),
      this.prisma.organizationMember.count({ where }),
    ]);

    return createPaginatedResponse(memberships.map(mapUserToDto), total, query);
  }

  // GET /api/v1/users/:id
  async findOne(
    organizationId: string,
    userId: string,
  ): Promise<UserDetailDto> {
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
      select: membershipSelect,
    });

    if (!membership) {
      throw new NotFoundException('User not found');
    }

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

  // POST /api/v1/users
  async create(organizationId: string, dto: CreateUserDto): Promise<UserDto> {
    const email = dto.email.trim().toLowerCase();
    const fullName = dto.fullName.trim();

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const existingUser = await tx.user.findUnique({
          where: { email },
          select: { id: true },
        });

        let userId: string;

        if (existingUser) {
          userId = existingUser.id;
        } else {
          const newUser = await tx.user.create({
            data: {
              email,
              fullName,
              passwordHash,
            },
            select: { id: true },
          });

          userId = newUser.id;
        }

        const existingMembership = await tx.organizationMember.findUnique({
          where: {
            organizationId_userId: {
              organizationId,
              userId,
            },
          },
        });

        if (existingMembership) {
          throw new ConflictException(
            'User is already a member of this organization',
          );
        }

        const membership = await tx.organizationMember.create({
          data: {
            organizationId,
            userId,
            role: dto.role,
          },
          select: membershipSelect,
        });

        return mapUserToDto(membership);
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'User is already a member of this organization',
        );
      }

      throw error;
    }
  }

  // PATCH /api/v1/users/:id
  async update(
    organizationId: string,
    currentUserId: string,
    targetUserId: string,
    dto: UpdateUserDto,
  ): Promise<UserDto> {
    if (
      currentUserId === targetUserId &&
      (dto.role !== undefined || dto.isActive !== undefined)
    ) {
      throw new ConflictException('You cannot change your own role or status');
    }

    return this.prisma.$transaction(
      async (tx) => {
        // Serialize admin-status changes within this organization.
        await tx.$queryRaw<Array<{ id: string }>>`
          SELECT id
          FROM organizations
          WHERE id = ${organizationId}::uuid
          FOR UPDATE
        `;

        const membership = await tx.organizationMember.findUnique({
          where: {
            organizationId_userId: {
              organizationId,
              userId: targetUserId,
            },
          },
          select: membershipSelect,
        });

        if (!membership) {
          throw new NotFoundException('User not found');
        }

        const willRemoveAdmin =
          membership.role === Role.ADMIN &&
          membership.user.isActive &&
          (dto.role === Role.MEMBER || dto.isActive === false);

        if (willRemoveAdmin) {
          const otherActiveAdmins = await tx.organizationMember.count({
            where: {
              organizationId,
              role: Role.ADMIN,
              userId: { not: targetUserId },
              user: { isActive: true },
            },
          });

          if (otherActiveAdmins === 0) {
            throw new ConflictException(
              'The organization must keep at least one active admin',
            );
          }
        }

        if (dto.role !== undefined) {
          await tx.organizationMember.update({
            where: {
              organizationId_userId: {
                organizationId,
                userId: targetUserId,
              },
            },
            data: { role: dto.role },
          });
        }

        if (dto.isActive !== undefined) {
          await tx.user.update({
            where: { id: targetUserId },
            data: { isActive: dto.isActive },
          });
        }

        const updatedMembership = await tx.organizationMember.findUniqueOrThrow(
          {
            where: {
              organizationId_userId: {
                organizationId,
                userId: targetUserId,
              },
            },
            select: membershipSelect,
          },
        );

        return mapUserToDto(updatedMembership);
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      },
    );
  }
}
