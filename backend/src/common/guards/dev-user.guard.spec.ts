
import 'reflect-metadata';

import {
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { DevUserGuard } from './dev-user.guard';

describe('DevUserGuard', () => {
  let guard: DevUserGuard;
  let reflector: { getAllAndOverride: jest.Mock };
  let configService: { get: jest.Mock };
  let prisma: {
    user: {
      findUnique: jest.Mock;
    };
  };
  let request: {
    headers: Record<string, string | string[] | undefined>;
    user?: unknown;
  };
  let context: ExecutionContext;

  const userId = '550e8400-e29b-41d4-a716-446655440000';

  beforeEach(() => {
    reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(false),
    };

    configService = {
      get: jest.fn().mockReturnValue('development'),
    };

    prisma = {
      user: {
        findUnique: jest.fn(),
      },
    };

    request = {
      headers: {},
    };

    context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(request),
      }),
    } as unknown as ExecutionContext;

    guard = new DevUserGuard(
      reflector as unknown as Reflector,
      configService as unknown as ConfigService,
      prisma as unknown as PrismaService,
    );
  });

  it('should allow public endpoints without authentication', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('should reject protected requests in production', async () => {
    configService.get.mockReturnValue('production');

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('should reject requests without a user ID', async () => {
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('should reject an invalid UUID', async () => {
    request.headers['x-dev-user-id'] = 'invalid-uuid';

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('should reject a user who does not exist', async () => {
    request.headers['x-dev-user-id'] = userId;
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('should reject an inactive user', async () => {
    request.headers['x-dev-user-id'] = userId;
    prisma.user.findUnique.mockResolvedValue({
      id: userId,
      email: 'admin@teamdesk.test',
      fullName: 'Test Admin',
      isActive: false,
      memberships: [],
    });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('should attach the user and allow a valid request', async () => {
    request.headers['x-dev-user-id'] = userId;

    prisma.user.findUnique.mockResolvedValue({
      id: userId,
      email: 'admin@teamdesk.test',
      fullName: 'Test Admin',
      isActive: true,
      memberships: [
        {
          organizationId: '650e8400-e29b-41d4-a716-446655440000',
          role: 'ADMIN',
        },
      ],
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(request.user).toEqual({
      id: userId,
      email: 'admin@teamdesk.test',
      fullName: 'Test Admin',
      organizationId: '650e8400-e29b-41d4-a716-446655440000',
      role: 'ADMIN',
    });
  });
});
