import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import type { RoleMutationResult } from './users.service';

const mockUser = { id: 1, status: 'active', profile: { displayName: 'Tester' } } as unknown as User;

function createEntityManagerMock() {
  const flush = jest.fn().mockResolvedValue(undefined);
  const removeFlush = jest.fn().mockResolvedValue(undefined);

  return {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn((entity, data) => ({ ...data })),
    persist: jest.fn(),
    flush,
    getReference: jest.fn((entity, id) => ({ id })),
    nativeUpdate: jest.fn().mockResolvedValue({}),
    remove: jest.fn().mockReturnValue({ flush: removeFlush }),
    removeFlush,
  } as unknown as jest.Mocked<EntityManager> & { removeFlush: jest.MockedFunction<any> };
}

function createEventEmitterMock() {
  return {
    emit: jest.fn(),
  } as unknown as jest.Mocked<EventEmitter2>;
}

describe('UsersService', () => {
  let em: ReturnType<typeof createEntityManagerMock>;
  let events: jest.Mocked<EventEmitter2>;
  let service: UsersService;

  beforeEach(() => {
    em = createEntityManagerMock();
    events = createEventEmitterMock();
    service = new UsersService(em, events);
  });

  describe('assignRole', () => {
    it('assigns new role, rotates sessions and emits event', async () => {
      (em.findOne as jest.MockedFunction<any>).mockImplementation(async (entity, where) => {
        if (entity === User && where.id === mockUser.id) {
          return mockUser;
        }
        if (entity === UserRoleEntity) {
          return null;
        }
        return null;
      });
      (em.find as jest.MockedFunction<any>).mockResolvedValue([
        { role: 'creator' },
        { role: 'fan' },
      ]);

      const result = (await service.assignRole(mockUser.id, 'creator', 99)) as RoleMutationResult;

      expect(result.duplicate).toBe(false);
      expect(result.sessionRotated).toBe(true);
      expect(result.roles).toEqual(['creator', 'fan']);
      expect(em.create).toHaveBeenCalledWith(UserRoleEntity, { user: mockUser, role: 'creator' });
      expect(em.nativeUpdate).toHaveBeenCalledWith(
        RefreshToken,
        { user: mockUser.id, revokedAt: null },
        expect.objectContaining({ revokedAt: expect.any(Date) }),
      );
      expect(events.emit).toHaveBeenCalledWith(
        'roles.updated',
        expect.objectContaining({
          userId: mockUser.id,
          roles: ['creator', 'fan'],
          triggerSource: 'assign:creator',
        }),
      );
    });

    it('returns duplicate flag without rotating when role already assigned', async () => {
      (em.findOne as jest.MockedFunction<any>).mockImplementation(async (entity) => {
        if (entity === User) {
          return mockUser;
        }
        if (entity === UserRoleEntity) {
          return {
            user: mockUser,
            role: 'fan',
            createdAt: new Date(),
          } as unknown as UserRoleEntity;
        }
        return null;
      });
      (em.find as jest.MockedFunction<any>).mockResolvedValue([{ role: 'fan' }]);

      const result = await service.assignRole(mockUser.id, 'fan', 42);

      expect(result.duplicate).toBe(true);
      expect(result.sessionRotated).toBe(false);
      expect(em.nativeUpdate).not.toHaveBeenCalled();
      expect(events.emit).not.toHaveBeenCalled();
    });

    it('throws validation error for unsupported role', async () => {
      await expect(service.assignRole(mockUser.id, 'invalid' as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws when user not found', async () => {
      (em.findOne as jest.MockedFunction<any>).mockResolvedValue(null);
      await expect(service.assignRole(999, 'fan')).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeRole', () => {
    it('rejects removing base fan role', async () => {
      await expect(service.removeRole(mockUser.id, 'fan')).rejects.toThrow(BadRequestException);
    });

    it('removes existing role, rotates sessions and emits event', async () => {
      (em.findOne as jest.MockedFunction<any>).mockImplementation(async (entity, where) => {
        if (entity === User && where.id === mockUser.id) {
          return mockUser;
        }
        if (entity === UserRoleEntity && where.role === 'creator') {
          return {
            user: mockUser,
            role: 'creator',
            createdAt: new Date(),
          } as unknown as UserRoleEntity;
        }
        return null;
      });
      (em.find as jest.MockedFunction<any>).mockResolvedValue([{ role: 'fan' }]);

      const result = await service.removeRole(mockUser.id, 'creator', 7);

      expect(result.duplicate).toBe(false);
      expect(result.sessionRotated).toBe(true);
      expect(em.remove).toHaveBeenCalled();
      expect(em.removeFlush).toHaveBeenCalled();
      expect(events.emit).toHaveBeenCalledWith(
        'roles.updated',
        expect.objectContaining({
          triggerSource: 'remove:creator',
        }),
      );
    });

    it('throws when role not found', async () => {
      (em.findOne as jest.MockedFunction<any>).mockImplementation(async (entity) => {
        if (entity === User) {
          return mockUser;
        }
        if (entity === UserRoleEntity) {
          return null;
        }
        return null;
      });

      await expect(service.removeRole(mockUser.id, 'creator')).rejects.toThrow(NotFoundException);
    });
  });
});
