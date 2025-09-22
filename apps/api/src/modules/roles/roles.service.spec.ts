import { ConflictException, NotFoundException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';

import { RolesService } from './roles.service';
import { UsersService } from '../users/users.service';
import {
  CreatorApplication,
  type CreatorApplicationStatus,
} from '../users/entities/creator-application.entity';
import { User } from '../users/entities/user.entity';

const mockUser = {
  id: 42,
  profile: { displayName: 'Fan Tester' },
  roles: ['fan'],
} as unknown as User;

function createEntityManagerMock() {
  return {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn((entity, data) => ({
      ...data,
      id: 1,
      createdAt: new Date('2025-01-01T00:00:00Z'),
      updatedAt: new Date('2025-01-01T00:00:00Z'),
    })),
    persist: jest.fn(),
    flush: jest.fn().mockResolvedValue(undefined),
    getReference: jest.fn((_entity, id) => ({ id })),
  } as unknown as jest.Mocked<EntityManager>;
}

describe('RolesService', () => {
  let em: jest.Mocked<EntityManager>;
  let usersService: jest.Mocked<UsersService>;
  let service: RolesService;

  beforeEach(() => {
    em = createEntityManagerMock();
    usersService = {
      getCurrentUser: jest.fn().mockResolvedValue({ user: mockUser, roles: ['fan'] }),
      ensureCreatorProfile: jest.fn().mockResolvedValue(undefined),
      assignRole: jest.fn().mockResolvedValue({
        user: mockUser,
        roles: ['creator', 'fan'],
        duplicate: false,
        sessionRotated: true,
      }),
    } as unknown as jest.Mocked<UsersService>;

    service = new RolesService(em, usersService);
  });

  describe('requestUpgrade', () => {
    it('creates upgrade application and sets profile placeholder', async () => {
      (em.findOne as jest.MockedFunction<any>).mockResolvedValue(null);

      const dto = {
        displayName: 'Creator Alpha',
        domain: '插画',
        portfolioLinks: ['https://example.com/work'],
        bio: '作品集',
      };

      const app = await service.requestUpgrade(mockUser.id, dto);

      expect(usersService.ensureCreatorProfile).toHaveBeenCalledWith(
        mockUser.id,
        expect.objectContaining({ status: 'in_review' }),
      );
      expect(em.persist).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationType: 'upgrade',
          status: 'submitted',
        }),
      );
      expect(em.flush).toHaveBeenCalled();
      expect(app.applicationType).toBe('upgrade');
      expect(app.status).toBe('submitted');
      expect(app.form).toMatchObject({
        displayName: 'Creator Alpha',
        domain: '插画',
      });
    });

    it('throws conflict when upgrade request already pending', async () => {
      (em.findOne as jest.MockedFunction<any>).mockResolvedValue({ id: 99, status: 'submitted' });

      await expect(
        service.requestUpgrade(mockUser.id, {
          displayName: 'Creator',
          domain: '摄影',
          portfolioLinks: ['https://example.com'],
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('reviewUpgrade', () => {
    it('approves upgrade, assigns role and returns session rotation state', async () => {
      const application = {
        id: 12,
        status: 'submitted',
        applicationType: 'upgrade',
        user: mockUser,
        form: {},
        reviewNotes: null,
        createdAt: new Date('2025-01-01T00:00:00Z'),
        updatedAt: new Date('2025-01-01T00:00:00Z'),
        decisionAt: undefined,
      } as unknown as CreatorApplication;

      (em.findOne as jest.MockedFunction<any>).mockResolvedValue(application);

      const result = await service.reviewUpgrade(12, 100, { status: 'approved' });

      expect(usersService.assignRole).toHaveBeenCalledWith(mockUser.id, 'creator', 100);
      expect(usersService.ensureCreatorProfile).toHaveBeenCalledWith(mockUser.id, {
        status: 'approved',
      });
      expect(result.roles).toEqual(['creator', 'fan']);
      expect(result.sessionRotated).toBe(true);
      expect(application.status).toBe('approved');
      expect(application.decisionAt).toBeInstanceOf(Date);
      expect(em.flush).toHaveBeenCalled();
    });

    it('rejects upgrade and returns current roles without rotation', async () => {
      const application = {
        id: 13,
        status: 'submitted',
        applicationType: 'upgrade',
        user: mockUser,
        form: {},
        createdAt: new Date('2025-01-01T00:00:00Z'),
        updatedAt: new Date('2025-01-01T00:00:00Z'),
      } as unknown as CreatorApplication;

      (em.findOne as jest.MockedFunction<any>).mockResolvedValue(application);
      usersService.getCurrentUser.mockResolvedValueOnce({ user: mockUser, roles: ['fan'] });

      const result = await service.reviewUpgrade(13, 200, {
        status: 'rejected',
        reviewNotes: '资料不足',
      });

      expect(usersService.assignRole).not.toHaveBeenCalled();
      expect(usersService.ensureCreatorProfile).toHaveBeenCalledWith(mockUser.id, {
        status: 'draft',
      });
      expect(result.roles).toEqual(['fan']);
      expect(result.sessionRotated).toBe(false);
      expect(application.status).toBe('rejected');
      expect(application.reviewNotes).toBe('资料不足');
      expect(em.flush).toHaveBeenCalled();
    });

    it('throws not found when application missing', async () => {
      (em.findOne as jest.MockedFunction<any>).mockResolvedValue(null);

      await expect(service.reviewUpgrade(999, 1, { status: 'approved' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('listApplications', () => {
    it('returns applications filtered by status when provided', async () => {
      const pending = [
        {
          id: 1,
          status: 'submitted',
          user: mockUser,
          reviewer: null,
        },
      ] as unknown as CreatorApplication[];

      (em.find as jest.MockedFunction<any>).mockResolvedValue(pending);

      const result = await service.listApplications('submitted' as CreatorApplicationStatus);

      expect(em.find).toHaveBeenCalledWith(
        CreatorApplication,
        { status: 'submitted' },
        { populate: ['user', 'reviewer'] },
      );
      expect(result).toEqual(pending);
    });

    it('returns all applications when status not provided', async () => {
      const list = [{ id: 2, status: 'approved' }] as unknown as CreatorApplication[];
      (em.find as jest.MockedFunction<any>).mockResolvedValue(list);

      const result = await service.listApplications();

      expect(em.find).toHaveBeenCalledWith(
        CreatorApplication,
        {},
        { populate: ['user', 'reviewer'] },
      );
      expect(result).toEqual(list);
    });
  });
});
