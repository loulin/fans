import { UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import type { AssignRoleDto } from './dto/assign-role.dto';
import type { RoleMutationResponseDto } from './dto/role-mutation-response.dto';

describe('UsersController', () => {
  let controller: UsersController;
  let service: jest.Mocked<UsersService>;
  let response: Pick<Response, 'setHeader'>;

  const createRequest = (user: Record<string, unknown> | undefined): Request =>
    ({ user }) as unknown as Request;

  beforeEach(() => {
    service = {
      getCurrentUser: jest.fn(),
      assignRole: jest.fn(),
      removeRole: jest.fn(),
    } as unknown as jest.Mocked<UsersService>;
    controller = new UsersController(service);
    response = { setHeader: jest.fn() } as unknown as Pick<Response, 'setHeader'>;
  });

  it('returns current user information with roles', async () => {
    service.getCurrentUser.mockResolvedValue({
      user: { id: 12, status: 'active', profile: { displayName: 'QA' } } as any,
      roles: ['fan', 'creator'],
    });

    const result = await controller.getMe(createRequest({ userId: 12 }));

    expect(service.getCurrentUser).toHaveBeenCalledWith(12);
    expect(result).toEqual({
      id: 12,
      status: 'active',
      profile: { displayName: 'QA' },
      roles: ['fan', 'creator'],
    });
  });

  it('assigns role and sets rotation header when session rotated', async () => {
    const dto = { role: 'admin' } as AssignRoleDto;
    service.assignRole.mockResolvedValue({
      user: { id: 25, status: 'active', profile: { displayName: 'Admin' } } as any,
      roles: ['admin', 'fan'],
      duplicate: false,
      sessionRotated: true,
    });

    const result = (await controller.assignRole(
      25,
      dto,
      createRequest({ userId: 99 }),
      response as Response,
    )) as RoleMutationResponseDto;

    expect(service.assignRole).toHaveBeenCalledWith(25, 'admin', 99);
    expect(response.setHeader).toHaveBeenCalledWith('x-session-rotated', 'true');
    expect(result.sessionRotated).toBe(true);
  });

  it('assigns role without header when session unchanged', async () => {
    const dto = { role: 'creator' } as AssignRoleDto;
    service.assignRole.mockResolvedValue({
      user: { id: 33, status: 'active' } as any,
      roles: ['creator', 'fan'],
      duplicate: true,
      sessionRotated: false,
    });

    const result = await controller.assignRole(
      33,
      dto,
      createRequest({ sub: 5 }),
      response as Response,
    );

    expect(service.assignRole).toHaveBeenCalledWith(33, 'creator', 5);
    expect(response.setHeader).not.toHaveBeenCalled();
    expect(result.duplicate).toBe(true);
    expect(result.sessionRotated).toBeUndefined();
  });

  it('removes role and sets rotation header when needed', async () => {
    service.removeRole.mockResolvedValue({
      user: { id: 44, status: 'active' } as any,
      roles: ['fan'],
      duplicate: false,
      sessionRotated: true,
    });

    const result = await controller.removeRole(
      44,
      'creator',
      createRequest({ userId: 7 }),
      response as Response,
    );

    expect(service.removeRole).toHaveBeenCalledWith(44, 'creator', 7);
    expect(response.setHeader).toHaveBeenCalledWith('x-session-rotated', 'true');
    expect(result.roles).toEqual(['fan']);
  });

  it('throws when request is missing authenticated user', async () => {
    await expect(
      controller.assignRole(
        1,
        { role: 'fan' } as AssignRoleDto,
        createRequest(undefined),
        response as Response,
      ),
    ).rejects.toThrow(UnauthorizedException);
    expect(service.assignRole).not.toHaveBeenCalled();
  });
});
