
// DEV ONLY - removed in issue #21

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { isUUID } from 'class-validator';
import { PrismaService } from '../../prisma/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { AuthUser } from '../types/auth-user.type';

@Injectable()
export class DevUserGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) {
      return true;
    }

    const nodeEnv = this.configService.get<string>(
      'NODE_ENV',
      'development',
    );

    // Never trust the development user header in production.
    if (nodeEnv === 'production') {
      throw new UnauthorizedException();
    }

    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
      user?: AuthUser;
    }>();

    const userId = request.headers['x-dev-user-id'];

    if (typeof userId !== 'string' || !isUUID(userId)) {
      throw new UnauthorizedException();
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        isActive: true,
        memberships: {
          orderBy: { createdAt: 'asc' },
          take: 1,
          select: {
            organizationId: true,
            role: true,
          },
        },
      },
    });

    if (!user || !user.isActive || user.memberships.length === 0) {
      throw new UnauthorizedException();
    }

    const membership = user.memberships[0];

    request.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      organizationId: membership.organizationId,
      role: membership.role,
    };

    return true;
  }
}
