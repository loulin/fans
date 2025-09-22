import { UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';

import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import type { RoleUpgradeRequestDto } from './dto/role-upgrade-request.dto';
import type { RoleUpgradeReviewDto } from './dto/role-upgrade-review.dto';

describe('RolesController', () => {
  let controller: RolesController;
  let service: jest.Mocked<RolesService>;
  let response: Pick<Response, 'setHeader'>;

  const createRequest = (user: Record<string, unknown> | undefined): Request =>
    ({ user }) as unknown as Request;

  beforeEach(() => {
    service = {
      requestUpgrade: jest.fn(),
      reviewUpgrade: jest.fn(),
      listApplications: jest.fn(),
    } as unknown as jest.Mocked<RolesService>;
    controller = new RolesController(service);
    response = { setHeader: jest.fn() } as unknown as Pick<Response, 'setHeader'>;
  });

  it('submits upgrade requests with current user id', async () => {
    const dto = {
      displayName: 'Creator',
      domain: '插画',
      portfolioLinks: ['https://example.com/work'],
    } as RoleUpgradeRequestDto;

    service.requestUpgrade.mockResolvedValue({
      id: 1,
      status: 'submitted',
      form: {},
      createdAt: new Date('2025-01-01T00:00:00Z'),
      updatedAt: new Date('2025-01-01T00:00:00Z'),
    } as any);

    const result = await controller.requestUpgrade(dto, createRequest({ userId: 11 }));

    expect(service.requestUpgrade).toHaveBeenCalledWith(11, dto);
    expect(result).toMatchObject({
      id: 1,
      status: 'submitted',
      submittedAt: '2025-01-01T00:00:00.000Z',
    });
  });

  it('reviews upgrade and sets rotation header when flagged', async () => {
    const dto = { status: 'approved' } as RoleUpgradeReviewDto;
    service.reviewUpgrade.mockResolvedValue({
      application: {
        id: 9,
        status: 'approved',
        form: {},
        applicationType: 'upgrade',
        user: { id: 11 } as any,
        createdAt: new Date('2025-01-02T00:00:00Z'),
        updatedAt: new Date('2025-01-02T00:00:00Z'),
        decisionAt: new Date('2025-01-02T01:00:00Z'),
        reviewNotes: 'ok',
      },
      roles: ['fan', 'creator'],
      sessionRotated: true,
    });

    const result = await controller.reviewUpgrade(
      9,
      dto,
      createRequest({ sub: 77 }),
      response as Response,
    );

    expect(service.reviewUpgrade).toHaveBeenCalledWith(9, 77, dto);
    expect(response.setHeader).toHaveBeenCalledWith('x-session-rotated', 'true');
    expect(result.roles).toEqual(['fan', 'creator']);
    expect(result.decisionAt).toBe('2025-01-02T01:00:00.000Z');
  });

  it('omits rotation header when session unchanged', async () => {
    const dto = { status: 'rejected', reviewNotes: '资料不足' } as RoleUpgradeReviewDto;
    service.reviewUpgrade.mockResolvedValue({
      application: {
        id: 10,
        status: 'rejected',
        form: {},
        applicationType: 'upgrade',
        user: { id: 11 } as any,
        createdAt: new Date('2025-01-03T00:00:00Z'),
        updatedAt: new Date('2025-01-03T02:00:00Z'),
        decisionAt: null,
        reviewNotes: '资料不足',
      },
      roles: ['fan'],
      sessionRotated: false,
    });

    const result = await controller.reviewUpgrade(
      10,
      dto,
      createRequest({ userId: 52 }),
      response as Response,
    );

    expect(service.reviewUpgrade).toHaveBeenCalledWith(10, 52, dto);
    expect(response.setHeader).not.toHaveBeenCalled();
    expect(result.sessionRotated).toBe(false);
    expect(result.reviewNotes).toBe('资料不足');
  });

  it('throws UnauthorizedException when user missing', async () => {
    await expect(
      controller.requestUpgrade(
        {
          displayName: 'Test',
          domain: '摄影',
          portfolioLinks: ['https://portfolio.dev'],
        } as RoleUpgradeRequestDto,
        createRequest(undefined),
      ),
    ).rejects.toThrow(UnauthorizedException);
    expect(service.requestUpgrade).not.toHaveBeenCalled();
  });
});
