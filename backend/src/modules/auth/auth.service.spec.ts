import { jest } from '@jest/globals';
import {
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../../common/types/auth-user.type';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const userId = '550e8400-e29b-41d4-a716-446655440000';
  const organizationId = '650e8400-e29b-41d4-a716-446655440000';

  const user = {
    id: userId,
    email: 'user@teamdesk.test',
    fullName: 'Test User',
    passwordHash: '',
    isActive: true,
  };

  const organization = {
    id: organizationId,
    name: 'Test Organization',
  };

  const membership = {
    organizationId,
    userId,
    role: Role.ADMIN,
    organization,
  };

  const currentUser: AuthUser = {
    id: userId,
    email: user.email,
    fullName: user.fullName,
    organizationId,
    role: Role.ADMIN,
  };

  type AsyncMock<T> = jest.Mock<(...args: never[]) => Promise<T>>;

  let prisma: {
    $transaction: jest.Mock<(...args: never[]) => Promise<unknown>>;
    user: {
      findUnique: AsyncMock<
        | (typeof user & {
            memberships: (typeof membership)[];
          })
        | null
      >;
    };
    organizationMember: {
      findUnique: AsyncMock<typeof membership | null>;
    };
  };

  let jwtService: {
    signAsync: AsyncMock<string>;
  };

  beforeEach(async () => {
    jest.restoreAllMocks();
    user.passwordHash = await bcrypt.hash('Password123', 4);

    prisma = {
      $transaction: jest.fn<(...args: never[]) => Promise<unknown>>(),
      user: {
        findUnique: jest.fn<
          (...args: never[]) => Promise<
            | (typeof user & {
                memberships: (typeof membership)[];
              })
            | null
          >
        >(),
      },
      organizationMember: {
        findUnique:
          jest.fn<(...args: never[]) => Promise<typeof membership | null>>(),
      },
    };

    jwtService = {
      signAsync: jest
        .fn<(...args: never[]) => Promise<string>>()
        .mockImplementation(async () => 'test-jwt-token'),
    };

    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService as unknown as JwtService,
    );
  });

  describe('register', () => {
    it('should create a user, organization and ADMIN membership', async () => {
      const userCreate = jest.fn().mockImplementation(async () => user);
      const organizationCreate = jest
        .fn()
        .mockImplementation(async () => organization);
      const membershipCreate = jest
        .fn()
        .mockImplementation(async () => membership);

      const transactionClient = {
        user: { create: userCreate },
        organization: { create: organizationCreate },
        organizationMember: { create: membershipCreate },
      };

      prisma.$transaction.mockImplementation(async (...args) => {
        const callback = args[0] as (
          tx: typeof transactionClient,
        ) => Promise<unknown>;

        return callback(transactionClient);
      });

      const result = await service.register({
        fullName: ' Test User ',
        email: ' USER@TEAMDESK.TEST ',
        password: 'Password123',
        organizationName: ' Test Organization ',
      });

      expect(userCreate).toHaveBeenCalledWith({
        data: {
          email: 'user@teamdesk.test',
          passwordHash: expect.any(String),
          fullName: 'Test User',
        },
      });
      expect(organizationCreate).toHaveBeenCalledWith({
        data: { name: 'Test Organization' },
      });
      expect(membershipCreate).toHaveBeenCalledWith({
        data: { userId, organizationId, role: Role.ADMIN },
      });
      expect(result.user.role).toBe(Role.ADMIN);
      expect(result.token).toBe('test-jwt-token');
    });

    it('should reject duplicate email addresses', async () => {
      prisma.$transaction.mockImplementation(async () => {
        throw new PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: 'test',
        });
      });

      await expect(
        service.register({
          fullName: 'Test User',
          email: 'user@teamdesk.test',
          password: 'Password123',
          organizationName: 'Test Organization',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      prisma.user.findUnique.mockImplementation(async () => ({
        ...user,
        memberships: [membership],
      }));

      const result = await service.login({
        email: ' USER@TEAMDESK.TEST ',
        password: 'Password123',
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { email: 'user@teamdesk.test' },
        }),
      );
      expect(result.user.role).toBe(Role.ADMIN);
      expect(result.token).toBe('test-jwt-token');
    });

    it('should reject an unknown email', async () => {
      prisma.user.findUnique.mockImplementation(async () => null);

      await expect(
        service.login({
          email: 'unknown@teamdesk.test',
          password: 'Password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject an incorrect password', async () => {
      prisma.user.findUnique.mockImplementation(async () => ({
        ...user,
        memberships: [membership],
      }));

      await expect(
        service.login({
          email: user.email,
          password: 'WrongPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject a deactivated account', async () => {
      prisma.user.findUnique.mockImplementation(async () => ({
        ...user,
        isActive: false,
        memberships: [membership],
      }));

      await expect(
        service.login({
          email: user.email,
          password: 'Password123',
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject a user without organization membership', async () => {
      prisma.user.findUnique.mockImplementation(async () => ({
        ...user,
        memberships: [],
      }));

      await expect(
        service.login({
          email: user.email,
          password: 'Password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getCurrentUser', () => {
    it('should return the current user and organization membership', async () => {
      prisma.organizationMember.findUnique.mockImplementation(
        async () => membership,
      );

      const result = await service.getCurrentUser(currentUser);

      expect(result).toEqual({
        id: userId,
        email: user.email,
        fullName: user.fullName,
        organization,
        role: Role.ADMIN,
      });
    });

    it('should reject a user without membership', async () => {
      prisma.organizationMember.findUnique.mockImplementation(async () => null);

      await expect(service.getCurrentUser(currentUser)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
