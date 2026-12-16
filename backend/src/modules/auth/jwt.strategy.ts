import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { isUUID } from 'class-validator';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthUser } from '../../common/types/auth-user.type';

type JwtPayload = {
  sub: string;
  orgId: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const cookieName = configService.get<string>(
      'COOKIE_NAME',
      'teamdesk_token',
    );

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request): string | null =>
          request?.cookies?.[cookieName] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    if (!isUUID(payload.sub) || !isUUID(payload.orgId)) {
      throw new UnauthorizedException();
    }

    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: payload.orgId,
          userId: payload.sub,
        },
      },
      include: {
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

    if (!membership || !membership.user.isActive) {
      throw new UnauthorizedException();
    }

    return {
      id: membership.user.id,
      email: membership.user.email,
      fullName: membership.user.fullName,
      organizationId: membership.organizationId,
      role: membership.role,
    };
  }
}
