import { jest } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

const organizationId = '650e8400-e29b-41d4-a716-446655440000';
const adminId = '550e8400-e29b-41d4-a716-446655440000';
const memberId = '750e8400-e29b-41d4-a716-446655440000';

const createMembership = (id: string, role: Role, isActive = true) => ({
  id: `membership-${id}`,
  organizationId,
  userId: id,
  role,
  createdAt: new Date('2026-12-16T10:00:00.000Z'),
  updatedAt: new Date('2026-12-16T10:00:00.000Z'),
  user: {
    id,
    email: `${id}@example.com`,
    fullName: 'Test User',
    isActive,
  },
});

type AsyncMock = jest.Mock<(...args: unknown[]) => Promise<unknown>>;

type TransactionMock = jest.Mock<(...args: unknown[]) => Promise<unknown>>;

describe('UsersService admin management', () => {
  let service: UsersService;

  let tx: {
    user: {
      findUnique: AsyncMock;
      create: AsyncMock;
      update: AsyncMock;
    };
    organizationMember: {
      findUnique: AsyncMock;
      findUniqueOrThrow: AsyncMock;
      create: AsyncMock;
      update: AsyncMock;
      count: AsyncMock;
    };
    $queryRaw: AsyncMock;
  };
  let prisma: {
    $transaction: TransactionMock;
  };

  beforeEach(() => {
    const createAsyncMock = (): AsyncMock =>
      jest.fn<(...args: unknown[]) => Promise<unknown>>();

    tx = {
      user: {
        findUnique: createAsyncMock(),
        create: createAsyncMock(),
        update: createAsyncMock(),
      },
      organizationMember: {
        findUnique: createAsyncMock(),
        findUniqueOrThrow: createAsyncMock(),
        create: createAsyncMock(),
        update: createAsyncMock(),
        count: createAsyncMock(),
      },
      $queryRaw: createAsyncMock(),
    };

    prisma = {
      $transaction: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    };

    prisma.$transaction.mockImplementation(async (...args: unknown[]) => {
      const callback = args[0] as (transaction: typeof tx) => Promise<unknown>;

      return callback(tx);
    });

    service = new UsersService(prisma as unknown as PrismaService);
  });

  describe('create', () => {
    const dto: CreateUserDto = {
      fullName: ' New User ',
      email: ' NEWUSER@EXAMPLE.COM ',
      password: 'password123',
      role: Role.MEMBER,
    };

    it('creates a new user and organization membership', async () => {
      tx.user.findUnique.mockResolvedValue(null);
      tx.user.create.mockResolvedValue({ id: memberId });

      const membership = createMembership(memberId, Role.MEMBER);
      tx.organizationMember.findUnique.mockResolvedValue(null);
      tx.organizationMember.create.mockResolvedValue(membership);

      const result = await service.create(organizationId, dto);

      expect(tx.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'newuser@example.com',
            fullName: 'New User',
            passwordHash: expect.any(String),
          }),
          select: { id: true },
        }),
      );

      expect(tx.organizationMember.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            organizationId,
            userId: memberId,
            role: Role.MEMBER,
          },
        }),
      );

      expect(result).toMatchObject({
        id: memberId,
        role: Role.MEMBER,
        isActive: true,
      });

      expect(result).not.toHaveProperty('passwordHash');
    });

    it('adds an existing user without changing their password', async () => {
      tx.user.findUnique.mockResolvedValue({ id: memberId });
      tx.organizationMember.findUnique.mockResolvedValue(null);

      const membership = createMembership(memberId, Role.ADMIN);
      tx.organizationMember.create.mockResolvedValue(membership);

      await service.create(organizationId, {
        ...dto,
        role: Role.ADMIN,
      });

      expect(tx.user.create).not.toHaveBeenCalled();
      expect(tx.user.update).not.toHaveBeenCalled();
      expect(tx.organizationMember.create).toHaveBeenCalled();
    });

    it('rejects a user who is already a member', async () => {
      tx.user.findUnique.mockResolvedValue({ id: memberId });
      tx.organizationMember.findUnique.mockResolvedValue({
        id: 'existing-membership',
      });

      await expect(service.create(organizationId, dto)).rejects.toThrow(
        new ConflictException('User is already a member of this organization'),
      );

      expect(tx.organizationMember.create).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('updates a member role', async () => {
      const currentMembership = createMembership(memberId, Role.MEMBER);

      const updatedMembership = createMembership(memberId, Role.ADMIN);

      tx.organizationMember.findUnique.mockResolvedValueOnce(currentMembership);

      tx.organizationMember.findUniqueOrThrow.mockResolvedValue(
        updatedMembership,
      );

      const result = await service.update(organizationId, adminId, memberId, {
        role: Role.ADMIN,
      });

      expect(tx.organizationMember.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { role: Role.ADMIN },
        }),
      );

      expect(result.role).toBe(Role.ADMIN);
    });

    it('updates the active status', async () => {
      const currentMembership = createMembership(memberId, Role.MEMBER);

      const updatedMembership = createMembership(memberId, Role.MEMBER, false);

      tx.organizationMember.findUnique.mockResolvedValue(currentMembership);

      tx.organizationMember.findUniqueOrThrow.mockResolvedValue(
        updatedMembership,
      );

      const result = await service.update(organizationId, adminId, memberId, {
        isActive: false,
      });

      expect(tx.user.update).toHaveBeenCalledWith({
        where: { id: memberId },
        data: { isActive: false },
      });

      expect(result.isActive).toBe(false);
    });

    it('rejects changing your own role or status', async () => {
      await expect(
        service.update(organizationId, adminId, adminId, { role: Role.MEMBER }),
      ).rejects.toThrow(
        new ConflictException('You cannot change your own role or status'),
      );

      await expect(
        service.update(organizationId, adminId, adminId, { isActive: false }),
      ).rejects.toThrow(
        new ConflictException('You cannot change your own role or status'),
      );

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('rejects removing the last active admin', async () => {
      tx.organizationMember.findUnique.mockResolvedValue(
        createMembership(adminId, Role.ADMIN),
      );

      tx.organizationMember.count.mockResolvedValue(0);

      await expect(
        service.update(organizationId, memberId, adminId, {
          role: Role.MEMBER,
        }),
      ).rejects.toThrow(
        new ConflictException(
          'The organization must keep at least one active admin',
        ),
      );

      expect(tx.organizationMember.update).not.toHaveBeenCalled();
    });

    it('returns 404 when the target is not an organization member', async () => {
      tx.organizationMember.findUnique.mockResolvedValue(null);

      await expect(
        service.update(organizationId, adminId, memberId, { role: Role.ADMIN }),
      ).rejects.toThrow(new NotFoundException('User not found'));

      expect(tx.organizationMember.update).not.toHaveBeenCalled();
    });

    it('allows an empty update without changing anything', async () => {
      const membership = createMembership(memberId, Role.MEMBER);

      tx.organizationMember.findUnique.mockResolvedValue(membership);
      tx.organizationMember.findUniqueOrThrow.mockResolvedValue(membership);

      const result = await service.update(
        organizationId,
        adminId,
        memberId,
        {} as UpdateUserDto,
      );

      expect(result.role).toBe(Role.MEMBER);
      expect(tx.organizationMember.update).not.toHaveBeenCalled();
      expect(tx.user.update).not.toHaveBeenCalled();
    });
  });
});
