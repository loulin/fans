import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { CreatorApplication } from '../users/entities/creator-application.entity';
import type { CreatorApplicationStatus } from '../users/entities/creator-application.entity';
import { UsersService } from '../users/users.service';
import type { RoleUpgradeRequestDto } from './dto/role-upgrade-request.dto';
import type { RoleUpgradeReviewDto } from './dto/role-upgrade-review.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class RolesService {
  private readonly logger = new Logger(RolesService.name);

  constructor(
    private readonly em: EntityManager,
    private readonly usersService: UsersService,
  ) {}

  async requestUpgrade(
    userId: number,
    payload: RoleUpgradeRequestDto,
  ): Promise<CreatorApplication> {
    const { user, roles } = await this.usersService.getCurrentUser(userId);
    if (roles.includes('creator')) {
      throw new BadRequestException({
        code: 'ALREADY_CREATOR',
        message: 'User already a creator',
      });
    }

    const existing = await this.em.findOne(CreatorApplication, {
      user: userId,
      applicationType: 'upgrade',
      status: { $in: ['submitted', 'in_review'] as CreatorApplicationStatus[] },
    });

    if (existing) {
      throw new ConflictException({
        code: 'ALREADY_EXISTS',
        message: 'Creator upgrade request already pending',
        details: { applicationId: existing.id, status: existing.status },
      });
    }

    await this.usersService.ensureCreatorProfile(userId, {
      status: 'in_review',
      bio: payload.bio ?? undefined,
      categories: [payload.domain],
      portfolio: { links: payload.portfolioLinks },
    });

    user.profile = {
      ...(user.profile ?? {}),
      displayName: payload.displayName,
    };

    const application = this.em.create(CreatorApplication, {
      user,
      applicationType: 'upgrade',
      status: 'submitted',
      form: {
        displayName: payload.displayName,
        domain: payload.domain,
        portfolioLinks: payload.portfolioLinks,
        bio: payload.bio,
      },
    });

    this.em.persist(application);
    await this.em.flush();

    this.logger.log(`roles.upgrade.requested user=${userId} domain=${payload.domain}`);

    return application;
  }

  async reviewUpgrade(
    applicationId: number,
    reviewerId: number,
    payload: RoleUpgradeReviewDto,
  ): Promise<{ application: CreatorApplication; roles: string[]; sessionRotated: boolean }> {
    const application = await this.em.findOne(
      CreatorApplication,
      { id: applicationId },
      { populate: ['user'] },
    );
    if (!application) {
      throw new NotFoundException({
        code: 'APPLICATION_NOT_FOUND',
        message: 'Upgrade request not found',
      });
    }

    application.status = payload.status === 'approved' ? 'approved' : 'rejected';
    application.reviewer = this.em.getReference(User, reviewerId);
    application.reviewNotes = payload.reviewNotes;
    application.decisionAt = new Date();
    application.updatedAt = new Date();

    let sessionRotated = false;
    let roles: string[] = [];

    if (payload.status === 'approved') {
      const { roles: updatedRoles, sessionRotated: rotated } = await this.usersService.assignRole(
        application.user.id,
        'creator',
        reviewerId,
      );
      await this.usersService.ensureCreatorProfile(application.user.id, {
        status: 'approved',
      });
      sessionRotated = rotated;
      roles = updatedRoles;
      this.logger.log(`roles.upgrade.approved user=${application.user.id} reviewer=${reviewerId}`);
    } else {
      await this.usersService.ensureCreatorProfile(application.user.id, {
        status: 'draft',
      });
      const { roles: currentRoles } = await this.usersService.getCurrentUser(application.user.id);
      roles = currentRoles;
      this.logger.log(`roles.upgrade.rejected user=${application.user.id} reviewer=${reviewerId}`);
    }

    await this.em.flush();

    return { application, roles, sessionRotated };
  }

  async listApplications(status?: CreatorApplicationStatus): Promise<CreatorApplication[]> {
    const where = status ? { status } : {};
    return this.em.find(CreatorApplication, where, { populate: ['user', 'reviewer'] });
  }
}
