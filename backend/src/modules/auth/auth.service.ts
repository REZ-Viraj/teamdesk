import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthUser } from '../../common/types/auth-user.type';
import { CurrentUserDto } from './dto/current-user.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const BCRYPT_ROUNDS = 12;
const INVALID_CREDENTIALS = 'Invalid email or password';

type UserWithMembership = Prisma.UserGetPayload<{
  include: {
    memberships: {
      include: {
        organization: true;
      };
    };
  };
}>;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ user: CurrentUserDto; token: string }> {
    const email = dto.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            email,
            passwordHash,
            fullName: dto.fullName.trim(),
          },
        });

        const organization = await tx.organization.create({
          data: {
            name: dto.organizationName.trim(),
          },
        });

        await tx.organizationMember.create({
          data: {
            userId: createdUser.id,
            organizationId: organization.id,
            role: Role.ADMIN,
          },
        });

        return {
          ...createdUser,
          organization,
          role: Role.ADMIN,
        };
      });

      const token = await this.createToken(user.id, user.organization.id);

      return {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          organization: {
            id: user.organization.id,
            name: user.organization.name,
          },
          role: user.role,
        },
        token,
      };
    } catch (error: unknown) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'An account with this email already exists',
        );
      }

      throw error;
    }
  }

  async login(dto: LoginDto): Promise<{ user: CurrentUserDto; token: string }> {
    const email = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        memberships: {
          orderBy: { createdAt: 'asc' },
          take: 1,
          include: {
            organization: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    if (!user.isActive) {
      throw new ForbiddenException('Account is deactivated');
    }

    const membership = user.memberships[0];

    if (!membership) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const token = await this.createToken(user.id, membership.organizationId);

    return {
      user: this.mapCurrentUser(user, membership),
      token,
    };
  }

  async getCurrentUser(authUser: AuthUser): Promise<CurrentUserDto> {
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: authUser.organizationId,
          userId: authUser.id,
        },
      },
      include: {
        organization: true,
      },
    });

    if (!membership) {
      throw new UnauthorizedException();
    }

    return {
      id: authUser.id,
      email: authUser.email,
      fullName: authUser.fullName,
      organization: {
        id: membership.organization.id,
        name: membership.organization.name,
      },
      role: membership.role,
    };
  }

  private async createToken(
    userId: string,
    organizationId: string,
  ): Promise<string> {
    return this.jwtService.signAsync({
      sub: userId,
      orgId: organizationId,
    });
  }

  private mapCurrentUser(
    user: UserWithMembership,
    membership: UserWithMembership['memberships'][number],
  ): CurrentUserDto {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      organization: {
        id: membership.organization.id,
        name: membership.organization.name,
      },
      role: membership.role,
    };
  }
}
