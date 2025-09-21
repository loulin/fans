import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, createHash } from 'node:crypto';
import argon2 from 'argon2';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';
import { AuthIdentity } from '../users/entities/auth-identity.entity';
import { UserRoleEntity } from '../users/entities/user-role.entity';
import { RefreshToken } from '../users/entities/refresh-token.entity';
import { AuditLog } from '../users/entities/audit-log.entity';
import { RedisService } from '../../common/redis/redis.service';
import { CreatorProfile } from '../users/entities/creator-profile.entity';
import {
  REGISTRABLE_ROLES,
  type RegistrableRole,
  isRegistrableRole,
} from '../users/user-roles.constant';

export type Provider = 'password' | 'phone' | 'email' | 'wechat';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly redis: RedisService,
  ) {}

  private normalizeIdentifier(provider: Provider, identifier: string): string {
    if (provider === 'email') return identifier.toLowerCase();
    if (provider === 'password') return identifier.toLowerCase();
    return identifier;
  }

  private hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private parseDurationToMs(expr: string | number | undefined, fallbackMs: number): number {
    if (!expr && expr !== 0) return fallbackMs;
    if (typeof expr === 'number') return expr;
    const m = String(expr).match(/^(\d+)(ms|s|m|h|d)$/);
    if (!m) return fallbackMs;
    const value = parseInt(m[1], 10);
    const unit = m[2];
    switch (unit) {
      case 'ms':
        return value;
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return fallbackMs;
    }
  }

  private async checkRateLimits(ip: string | undefined, identifier: string) {
    const limit = 5;
    const windowSec = 60;
    const idRes = await this.redis.incrementRateLimit(`login:id:${identifier}`, limit, windowSec);
    if (idRes.count > limit) {
      throw new HttpException(
        { code: 'RATE_LIMITED', message: 'Too many requests' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (ip) {
      const ipRes = await this.redis.incrementRateLimit(`login:ip:${ip}`, limit, windowSec);
      if (ipRes.count > limit) {
        throw new HttpException(
          { code: 'RATE_LIMITED', message: 'Too many requests' },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }
  }

  private async ensureNotLocked(identifier: string) {
    const lockKey = `auth:lock:${identifier}`;
    const locked = await this.redis.get(lockKey);
    if (locked) {
      throw new ForbiddenException({ code: 'LOCKED', message: 'Account temporarily locked' });
    }
  }

  private async registerFailure(identifier: string) {
    const failKey = `auth:fail:${identifier}`;
    const lockKey = `auth:lock:${identifier}`;
    const threshold = 5;
    const windowSec = 10 * 60; // 10 min
    const current = (await this.redis.get<number>(failKey)) || 0;
    const next = (current as number) + 1;
    await this.redis.set(failKey, next, windowSec);
    if (next >= threshold) {
      // lock for 10 minutes
      await this.redis.set(lockKey, 1, windowSec);
    }
  }

  private async clearFailures(identifier: string) {
    await this.redis.delete(`auth:fail:${identifier}`);
  }

  async register(
    provider: Provider,
    identifier: string,
    credential: string | undefined,
    profile: Record<string, any> | undefined,
    role: RegistrableRole,
    _ip?: string,
  ) {
    const norm = this.normalizeIdentifier(provider, identifier);
    const existing = await this.em.findOne(AuthIdentity, { provider, identifier: norm });
    if (existing) {
      throw new ConflictException({
        code: 'IDENTITY_CONFLICT',
        message: 'Identity already exists',
      });
    }

    if (!isRegistrableRole(role)) {
      throw new BadRequestException({
        code: 'VALIDATION_FAILED',
        message: 'Invalid registration role',
        details: { role, allowed: REGISTRABLE_ROLES },
      });
    }

    // create user
    const user = this.em.create(User, { profile });
    this.em.persist(user);
    await this.em.flush();

    // assign base roles (always include fan, plus requested role if different)
    const rolesToAssign = new Set<RegistrableRole>(['fan']);
    rolesToAssign.add(role);
    for (const roleName of rolesToAssign) {
      this.em.persist(this.em.create(UserRoleEntity, { user, role: roleName }));
    }

    if (role === 'creator') {
      const creatorProfile = this.em.create(CreatorProfile, {
        user,
        status: 'draft',
        bio: profile?.bio ?? undefined,
        categories: Array.isArray(profile?.categories)
          ? (profile.categories as string[])
          : undefined,
        portfolio: profile?.portfolio,
        socialLinks: profile?.socialLinks,
      });
      this.em.persist(creatorProfile);
    }

    // create identity
    let secretHash: string | undefined;
    if (provider === 'password') {
      if (!credential)
        throw new BadRequestException({ code: 'MISSING_PASSWORD', message: 'Missing password' });
      secretHash = await argon2.hash(credential, { type: argon2.argon2id });
    }

    const identity = this.em.create(AuthIdentity, {
      user,
      provider,
      identifier: norm,
      secretHash,
      verified: provider !== 'password',
      metadata: { primary: true },
    });
    this.em.persist(identity);

    await this.em.flush();

    await this.log(user, 'auth.register', { provider, identifier: norm });

    const roles = Array.from(rolesToAssign).sort();
    return { userId: user.id, roles };
  }

  private async verifyPassword(
    secretHash: string | null | undefined,
    credential: string,
  ): Promise<boolean> {
    if (!secretHash) return false;
    // Legacy dev placeholder (temporary compatibility)
    if (secretHash.startsWith('$argon2id$placeholder$')) {
      const b64 = secretHash.split('$').pop();
      return b64 === Buffer.from(credential).toString('base64');
    }
    try {
      return await argon2.verify(secretHash, credential, { type: argon2.argon2id });
    } catch {
      return false;
    }
  }

  async login(provider: Provider, identifier: string, credential: string, ip?: string) {
    const norm = this.normalizeIdentifier(provider, identifier);
    await this.ensureNotLocked(norm);
    await this.checkRateLimits(ip, norm);
    const identity = await this.em.findOne(
      AuthIdentity,
      { provider, identifier: norm },
      { populate: ['user'] },
    );
    if (!identity) {
      await this.registerFailure(norm);
      throw new UnauthorizedException({
        code: 'IDENTITY_NOT_FOUND',
        message: 'Identity not found',
      });
    }

    if (provider === 'password') {
      const ok = await this.verifyPassword(identity.secretHash, credential);
      if (!ok) {
        await this.registerFailure(norm);
        throw new UnauthorizedException({
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid credentials',
        });
      }
    } else if (provider === 'phone' || provider === 'email') {
      // Minimal dev stub: accept fixed OTP in non-production
      const otp = credential;
      const devOtp = this.config.get('DEV_STUB_OTP') || '000000';
      if (this.config.get('NODE_ENV') !== 'production') {
        if (otp !== devOtp) {
          await this.registerFailure(norm);
          throw new UnauthorizedException({ code: 'INVALID_OTP', message: 'Invalid OTP' });
        }
      } else {
        await this.registerFailure(norm);
        throw new UnauthorizedException({
          code: 'PROVIDER_UNAVAILABLE',
          message: 'OTP provider not configured',
        });
      }
    } else if (provider === 'wechat') {
      // Minimal dev stub: accept any non-empty credential in non-production
      if (this.config.get('NODE_ENV') === 'production') {
        await this.registerFailure(norm);
        throw new UnauthorizedException({
          code: 'PROVIDER_UNAVAILABLE',
          message: 'WeChat provider not configured',
        });
      }
      if (!credential) {
        await this.registerFailure(norm);
        throw new UnauthorizedException({ code: 'MISSING_TICKET', message: 'Missing code/ticket' });
      }
    }

    identity.lastLoginAt = new Date();
    await this.em.flush();

    const tokens = await this.issueTokens(identity.user.id, identity.id);

    await this.log(identity.user, 'auth.login', { provider });

    await this.clearFailures(norm);

    return { userId: identity.user.id, ...tokens };
  }

  private async issueTokens(userId: number, identityId?: number) {
    const jwtCfg = this.config.get('jwt') || {};
    const accessExp = jwtCfg?.accessToken?.expiresIn || '15m';
    const refreshExp = jwtCfg?.refreshToken?.expiresIn || '7d';
    const roleEntities = await this.em.find(UserRoleEntity, { user: userId });
    const roles = roleEntities.map((role) => role.role).sort();
    const accessToken = await this.jwt.signAsync(
      { sub: userId, aud: jwtCfg?.audience || 'fans-platform-users', roles },
      { expiresIn: accessExp },
    );
    const rawRefresh = `rt_${randomBytes(32).toString('base64url')}`;
    const tokenHash = this.hashRefreshToken(rawRefresh);
    const refresh = this.em.create(RefreshToken, {
      user: this.em.getReference(User, userId),
      identity: identityId ? this.em.getReference(AuthIdentity, identityId) : null,
      tokenHash,
      expiresAt: new Date(Date.now() + this.parseDurationToMs(refreshExp, 7 * 24 * 3600 * 1000)),
    });
    this.em.persist(refresh);
    await this.em.flush();
    return { accessToken, refreshToken: rawRefresh };
  }

  async refresh(refreshToken: string) {
    const hash = this.hashRefreshToken(refreshToken);
    const rec = await this.em.findOne(RefreshToken, { tokenHash: hash });
    if (!rec || rec.revokedAt || rec.expiresAt < new Date()) {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Invalid refresh token',
      });
    }
    const tokens = await this.issueTokens(rec.user.id, rec.identity?.id);
    // Rotate: revoke old
    rec.revokedAt = new Date();
    await this.em.flush();
    await this.log(rec.user, 'auth.refresh', {});
    return tokens;
  }

  async logout(refreshToken: string) {
    const hash = this.hashRefreshToken(refreshToken);
    const rec = await this.em.findOne(RefreshToken, { tokenHash: hash });
    if (rec && !rec.revokedAt) {
      rec.revokedAt = new Date();
      await this.em.flush();
      await this.log(rec.user, 'auth.logout', {});
    }
    return { success: true };
  }

  async linkIdentity(userId: number, provider: Provider, identifier: string, credential?: string) {
    const norm = this.normalizeIdentifier(provider, identifier);
    const exists = await this.em.findOne(AuthIdentity, { provider, identifier: norm });
    if (exists) {
      throw new ConflictException({
        code: 'IDENTITY_CONFLICT',
        message: 'Identity already linked',
      });
    }

    let secretHash: string | undefined;
    if (provider === 'password') {
      if (!credential)
        throw new BadRequestException({ code: 'MISSING_PASSWORD', message: 'Missing password' });
      secretHash = await argon2.hash(credential, { type: argon2.argon2id });
    }

    const identity = this.em.create(AuthIdentity, {
      user: this.em.getReference(User, userId),
      provider,
      identifier: norm,
      secretHash,
      verified: provider !== 'password',
    });
    this.em.persist(identity);
    await this.em.flush();
    await this.log(this.em.getReference(User, userId), 'auth.link_identity', { provider });
    return { success: true };
  }

  private async log(user: User, action: string, metadata?: Record<string, any>) {
    const log = this.em.create(AuditLog, { actor: user, action, metadata });
    this.em.persist(log);
    await this.em.flush();
  }
}
