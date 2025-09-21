import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { User } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { AuditLog } from './entities/audit-log.entity';
import { CreatorProfile } from './entities/creator-profile.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import type { UserRole } from './user-roles.constant';
import { USER_ROLES } from './user-roles.constant';

interface UserWithRoles {
  user: User;
  roles: UserRole[];
}

export interface RoleMutationResult extends UserWithRoles {
  duplicate: boolean;
  sessionRotated: boolean;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly em: EntityManager,
    private readonly events: EventEmitter2,
  ) {}

  async getCurrentUser(userId: number): Promise<UserWithRoles> {
    const user = await this.em.findOne(User, { id: userId });
    if (!user) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'User not found',
      });
    }

    const roles = await this.getUserRoles(userId);
    return { user, roles };
  }

  async assignRole(
    userId: number,
    role: UserRole,
    actorUserId?: number,
  ): Promise<RoleMutationResult> {
    if (!USER_ROLES.includes(role)) {
      throw new BadRequestException({
        code: 'VALIDATION_FAILED',
        message: `Unsupported role: ${role}`,
      });
    }

    const user = await this.em.findOne(User, { id: userId });
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const existing = await this.em.findOne(UserRoleEntity, { user: userId, role });
    let duplicate = false;
    if (existing) {
      duplicate = true;
    } else {
      this.em.persist(this.em.create(UserRoleEntity, { user, role }));
      await this.em.flush();
      await this.log(actorUserId, 'roles.assign', userId, { role });
    }

    const roles = await this.getUserRoles(userId);
    const sessionRotated = await this.syncRoleChange(
      userId,
      roles,
      duplicate ? null : `assign:${role}`,
      actorUserId,
    );

    return {
      user,
      roles,
      duplicate,
      sessionRotated,
    };
  }

  async removeRole(
    userId: number,
    role: UserRole,
    actorUserId?: number,
  ): Promise<RoleMutationResult> {
    if (role === 'fan') {
      throw new BadRequestException({
        code: 'ROLE_BASE_REQUIRED',
        message: 'User must keep fan role',
      });
    }

    const user = await this.em.findOne(User, { id: userId });
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const existing = await this.em.findOne(UserRoleEntity, { user: userId, role });
    if (!existing) {
      throw new NotFoundException({
        code: 'ROLE_NOT_FOUND',
        message: 'Role not assigned to user',
      });
    }

    await this.em.remove(existing).flush();
    await this.log(actorUserId, 'roles.remove', userId, { role });

    const roles = await this.getUserRoles(userId);
    const sessionRotated = await this.syncRoleChange(userId, roles, `remove:${role}`, actorUserId);

    return {
      user,
      roles,
      duplicate: false,
      sessionRotated,
    };
  }

  async ensureCreatorProfile(userId: number, data: Partial<CreatorProfile>): Promise<void> {
    let profile = await this.em.findOne(CreatorProfile, { user: userId });
    if (!profile) {
      profile = this.em.create(CreatorProfile, { user: this.em.getReference(User, userId) });
      this.em.persist(profile);
    }

    Object.assign(profile, data);
    await this.em.flush();
  }

  private async getUserRoles(userId: number): Promise<UserRole[]> {
    const roleEntities = await this.em.find(UserRoleEntity, { user: userId });
    return roleEntities.map((role) => role.role).sort();
  }

  private async log(
    actorUserId: number | undefined,
    action: string,
    targetUserId: number,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    const audit = this.em.create(AuditLog, {
      actor: actorUserId ? this.em.getReference(User, actorUserId) : null,
      action,
      targetType: 'user',
      targetId: targetUserId,
      metadata,
    });
    this.em.persist(audit);
    await this.em.flush();
  }

  private async syncRoleChange(
    userId: number,
    roles: UserRole[],
    trigger: string | null,
    actorUserId?: number,
  ): Promise<boolean> {
    if (!trigger) {
      return false;
    }

    const now = new Date();
    await this.em.nativeUpdate(RefreshToken, { user: userId, revokedAt: null }, { revokedAt: now });

    this.events.emit('roles.updated', {
      userId,
      roles,
      triggerSource: trigger,
      actorUserId,
      occurredAt: now,
    });

    return true;
  }
}
