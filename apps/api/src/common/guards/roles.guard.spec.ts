import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ExecutionContext } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';
import type { UserRole } from '../../modules/users/user-roles.constant';

const mockReflector = () =>
  ({
    getAllAndOverride: jest.fn(),
  }) as unknown as jest.Mocked<Reflector>;

const mockEntityManager = () =>
  ({
    find: jest.fn(),
  }) as unknown as jest.Mocked<EntityManager>;

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: jest.Mocked<Reflector>;
  let em: jest.Mocked<EntityManager>;

  beforeEach(() => {
    reflector = mockReflector();
    em = mockEntityManager();
    guard = new RolesGuard(reflector, em);
  });

  const createContext = (user: any): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    }) as unknown as ExecutionContext;

  it('allows access when database roles match requirement', async () => {
    reflector.getAllAndOverride.mockImplementation((metadataKey: unknown) => {
      if (metadataKey === ROLES_KEY) {
        return ['creator'];
      }
      return undefined;
    });

    const reqUser = { userId: 1, roles: ['creator', 'fan'] as UserRole[] };
    em.find.mockResolvedValueOnce([{ role: 'creator' }, { role: 'fan' }] as any);

    await expect(guard.canActivate(createContext(reqUser))).resolves.toBe(true);
    expect(em.find).toHaveBeenCalledWith(expect.any(Function), { user: 1 });
    expect(reqUser.roles).toEqual(['creator', 'fan']);
  });

  it('rejects access when database roles lack requirement even if payload still has it', async () => {
    reflector.getAllAndOverride.mockImplementation((metadataKey: unknown) => {
      if (metadataKey === ROLES_KEY) {
        return ['creator'];
      }
      return undefined;
    });

    const reqUser = { userId: 1, roles: ['creator', 'fan'] as UserRole[] };
    em.find.mockResolvedValueOnce([{ role: 'fan' }] as any);

    await expect(guard.canActivate(createContext(reqUser))).rejects.toThrow(ForbiddenException);
    expect(em.find).toHaveBeenCalledWith(expect.any(Function), { user: 1 });
    expect(reqUser.roles).toEqual(['fan']);
  });
});
