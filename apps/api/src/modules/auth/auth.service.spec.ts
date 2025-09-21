import { Test, TestingModule } from '@nestjs/testing';
import { EntityManager } from '@mikro-orm/core';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
  HttpException,
} from '@nestjs/common';
import argon2 from 'argon2';

import { AuthService, Provider } from './auth.service';
import { User } from '../users/entities/user.entity';
import { AuthIdentity } from '../users/entities/auth-identity.entity';
import { UserRoleEntity } from '../users/entities/user-role.entity';
import { RefreshToken } from '../users/entities/refresh-token.entity';
import { RedisService } from '../../common/redis/redis.service';

describe('AuthService', () => {
  let service: AuthService;
  let entityManager: jest.Mocked<EntityManager>;
  let jwtService: jest.Mocked<JwtService>;
  let configService: jest.Mocked<ConfigService>;
  let redisService: jest.Mocked<RedisService>;
  let servicePrivate: any;

  const mockUser = {
    id: 1,
    profile: { displayName: 'Test User' },
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as User;

  const mockAuthIdentity = {
    id: 1,
    user: mockUser,
    provider: 'password',
    identifier: 'test@example.com',
    secretHash: '$argon2id$v=19$m=65536,t=3,p=1$test',
    verified: true,
    metadata: { primary: true },
    createdAt: new Date(),
    updatedAt: new Date(),
  } as AuthIdentity;

  const mockRefreshToken = {
    id: 1,
    user: mockUser,
    identity: mockAuthIdentity,
    tokenHash: 'hashed-token',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    createdAt: new Date(),
  } as RefreshToken;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: EntityManager,
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            persist: jest.fn(),
            flush: jest.fn(),
            getReference: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: RedisService,
          useValue: {
            incrementRateLimit: jest.fn(),
            get: jest.fn(),
            set: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    servicePrivate = service as any;
    entityManager = module.get(EntityManager);
    entityManager.find.mockResolvedValue([]);
    jwtService = module.get(JwtService);
    configService = module.get(ConfigService);
    redisService = module.get(RedisService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('normalizeIdentifier', () => {
    it('should normalize email identifiers to lowercase', () => {
      const result = servicePrivate.normalizeIdentifier('email', 'TEST@EXAMPLE.COM');
      expect(result).toBe('test@example.com');
    });

    it('should normalize password identifiers to lowercase', () => {
      const result = servicePrivate.normalizeIdentifier('password', 'TEST@EXAMPLE.COM');
      expect(result).toBe('test@example.com');
    });

    it('should not modify phone and wechat identifiers', () => {
      expect(servicePrivate.normalizeIdentifier('phone', '+86123456789')).toBe('+86123456789');
      expect(servicePrivate.normalizeIdentifier('wechat', 'wxOpenId123')).toBe('wxOpenId123');
    });
  });

  describe('hashRefreshToken', () => {
    it('should generate consistent SHA256 hash for same token', () => {
      const token = 'test-refresh-token';
      const hash1 = servicePrivate.hashRefreshToken(token);
      const hash2 = servicePrivate.hashRefreshToken(token);

      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(64); // SHA256 produces 64 character hex string
    });

    it('should generate different hashes for different tokens', () => {
      const hash1 = servicePrivate.hashRefreshToken('token1');
      const hash2 = servicePrivate.hashRefreshToken('token2');

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('parseDurationToMs', () => {
    it('should parse milliseconds correctly', () => {
      expect(servicePrivate.parseDurationToMs('500ms', 1000)).toBe(500);
    });

    it('should parse seconds correctly', () => {
      expect(servicePrivate.parseDurationToMs('30s', 1000)).toBe(30000);
    });

    it('should parse minutes correctly', () => {
      expect(servicePrivate.parseDurationToMs('15m', 1000)).toBe(900000);
    });

    it('should parse hours correctly', () => {
      expect(servicePrivate.parseDurationToMs('2h', 1000)).toBe(7200000);
    });

    it('should parse days correctly', () => {
      expect(servicePrivate.parseDurationToMs('7d', 1000)).toBe(604800000);
    });

    it('should return fallback for invalid format', () => {
      expect(servicePrivate.parseDurationToMs('invalid', 5000)).toBe(5000);
    });

    it('should return fallback for undefined', () => {
      expect(servicePrivate.parseDurationToMs(undefined, 5000)).toBe(5000);
    });

    it('should handle numeric input', () => {
      expect(servicePrivate.parseDurationToMs(3000, 1000)).toBe(3000);
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct Argon2id password', async () => {
      const password = 'testPassword123!';
      const hash = await argon2.hash(password, { type: argon2.argon2id });

      const result = await servicePrivate.verifyPassword(hash, password);
      expect(result).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'testPassword123!';
      const wrongPassword = 'wrongPassword';
      const hash = await argon2.hash(password, { type: argon2.argon2id });

      const result = await servicePrivate.verifyPassword(hash, wrongPassword);
      expect(result).toBe(false);
    });

    it('should return false for null/undefined hash', async () => {
      const result1 = await servicePrivate.verifyPassword(null, 'password');
      const result2 = await servicePrivate.verifyPassword(undefined, 'password');

      expect(result1).toBe(false);
      expect(result2).toBe(false);
    });

    it('should handle legacy placeholder hashes', async () => {
      const legacyHash = '$argon2id$placeholder$dGVzdA==';
      const password = 'test';

      const result = await servicePrivate.verifyPassword(legacyHash, password);
      expect(result).toBe(true);
    });

    it('should reject invalid legacy placeholder', async () => {
      const legacyHash = '$argon2id$placeholder$dGVzdA==';
      const wrongPassword = 'wrong';

      const result = await servicePrivate.verifyPassword(legacyHash, wrongPassword);
      expect(result).toBe(false);
    });

    it('should handle argon2 verification errors gracefully', async () => {
      const invalidHash = 'invalid-hash-format';

      const result = await servicePrivate.verifyPassword(invalidHash, 'password');
      expect(result).toBe(false);
    });
  });

  describe('register', () => {
    beforeEach(() => {
      entityManager.findOne.mockResolvedValue(null);
      entityManager.create.mockImplementation((entity, data) => {
        if (entity === User) {
          return { ...data, id: 1 } as any; // Mock user with ID
        }
        return { ...data } as any;
      });
      entityManager.flush.mockResolvedValue(undefined);
    });

    it('should register new user with password provider', async () => {
      const provider: Provider = 'password';
      const identifier = 'test@example.com';
      const credential = 'password123!';
      const profile = { displayName: 'Test User' };

      const result = await service.register(provider, identifier, credential, profile, 'fan');

      expect(entityManager.findOne).toHaveBeenCalledWith(AuthIdentity, {
        provider,
        identifier: 'test@example.com', // normalized
      });
      expect(entityManager.create).toHaveBeenCalledWith(User, { profile });
      expect(entityManager.create).toHaveBeenCalledWith(UserRoleEntity, {
        user: expect.any(Object),
        role: 'fan',
      });
      expect(result.userId).toEqual(expect.any(Number));
      expect(result.roles).toEqual(['fan']);
    });

    it('should throw ConflictException for existing identity', async () => {
      entityManager.findOne.mockResolvedValue(mockAuthIdentity);

      await expect(
        service.register('password', 'test@example.com', 'password123!', undefined, 'fan'),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw BadRequestException for missing password', async () => {
      await expect(
        service.register('password', 'test@example.com', undefined, undefined, 'fan'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should register with non-password provider without credential', async () => {
      const result = await service.register(
        'wechat',
        'wx123',
        undefined,
        {
          displayName: 'WeChat User',
        },
        'fan',
      );

      expect(entityManager.create).toHaveBeenCalledWith(AuthIdentity, {
        user: expect.any(Object),
        provider: 'wechat',
        identifier: 'wx123',
        secretHash: undefined,
        verified: true, // non-password providers are pre-verified
        metadata: { primary: true },
      });
      expect(result.userId).toEqual(expect.any(Number));
      expect(result.roles).toEqual(['fan']);
    });

    it('assigns creator role and fan role when registering creator', async () => {
      const result = await service.register(
        'password',
        'creator@example.com',
        'Password123!',
        { displayName: 'Creator' },
        'creator',
      );

      const roleCalls = entityManager.create.mock.calls.filter(
        ([entity]) => entity === UserRoleEntity,
      );

      expect(roleCalls).toEqual(
        expect.arrayContaining([
          [UserRoleEntity, { user: expect.any(Object), role: 'fan' }],
          [UserRoleEntity, { user: expect.any(Object), role: 'creator' }],
        ]),
      );
      expect(result.roles).toEqual(expect.arrayContaining(['fan', 'creator']));
    });
  });

  describe('login', () => {
    beforeEach(() => {
      redisService.incrementRateLimit.mockResolvedValue({
        count: 1,
        remaining: 4,
        resetTime: Date.now() + 60000,
      });
      redisService.get.mockResolvedValue(null); // not locked
      configService.get.mockReturnValue('000000'); // DEV_STUB_OTP
      jwtService.signAsync.mockResolvedValue('mock-jwt-token');
    });

    it('should login successfully with correct password', async () => {
      const password = 'testPassword123!';
      const hashedPassword = await argon2.hash(password, { type: argon2.argon2id });
      const identityWithHash = { ...mockAuthIdentity, secretHash: hashedPassword };

      entityManager.findOne.mockResolvedValue(identityWithHash);
      entityManager.flush.mockResolvedValue(undefined);

      const result = await service.login('password', 'test@example.com', password);

      expect(result).toHaveProperty('userId');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(entityManager.flush).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for non-existent identity', async () => {
      entityManager.findOne.mockResolvedValue(null);

      await expect(
        service.login('password', 'nonexistent@example.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for incorrect password', async () => {
      const correctPassword = 'testPassword123!';
      const wrongPassword = 'wrongPassword';
      const hashedPassword = await argon2.hash(correctPassword, { type: argon2.argon2id });
      const identityWithHash = { ...mockAuthIdentity, secretHash: hashedPassword };

      entityManager.findOne.mockResolvedValue(identityWithHash);

      await expect(service.login('password', 'test@example.com', wrongPassword)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should handle phone provider with correct OTP in dev mode', async () => {
      configService.get.mockImplementation((key) => {
        if (key === 'NODE_ENV') return 'development';
        if (key === 'DEV_STUB_OTP') return '000000';
        return null;
      });

      entityManager.findOne.mockResolvedValue(mockAuthIdentity);

      const result = await service.login('phone', '+86123456789', '000000');

      expect(result).toHaveProperty('userId');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw UnauthorizedException for incorrect OTP', async () => {
      configService.get.mockImplementation((key) => {
        if (key === 'NODE_ENV') return 'development';
        if (key === 'DEV_STUB_OTP') return '000000';
        return null;
      });

      entityManager.findOne.mockResolvedValue(mockAuthIdentity);

      await expect(service.login('phone', '+86123456789', '111111')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should handle wechat provider in dev mode', async () => {
      configService.get.mockImplementation((key) => {
        if (key === 'NODE_ENV') return 'development';
        return null;
      });

      entityManager.findOne.mockResolvedValue(mockAuthIdentity);

      const result = await service.login('wechat', 'wx123', 'some-code');

      expect(result).toHaveProperty('userId');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw ForbiddenException when account is locked', async () => {
      redisService.get.mockResolvedValue('1'); // locked

      await expect(service.login('password', 'test@example.com', 'password')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw HttpException when rate limited', async () => {
      redisService.incrementRateLimit.mockResolvedValue({
        count: 6,
        remaining: 0,
        resetTime: Date.now() + 60000,
      });

      await expect(service.login('password', 'test@example.com', 'password')).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('refresh', () => {
    it('should refresh tokens successfully with valid token', async () => {
      const refreshToken = 'rt_validRefreshToken';
      const hashedToken = servicePrivate.hashRefreshToken(refreshToken);

      const validRefreshTokenEntity = {
        ...mockRefreshToken,
        tokenHash: hashedToken,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // future date
      };

      entityManager.findOne.mockResolvedValue(validRefreshTokenEntity);
      jwtService.signAsync.mockResolvedValue('new-access-token');
      entityManager.flush.mockResolvedValue(undefined);

      const result = await service.refresh(refreshToken);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(validRefreshTokenEntity.revokedAt).toBeInstanceOf(Date); // old token revoked
      expect(entityManager.flush).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for non-existent refresh token', async () => {
      entityManager.findOne.mockResolvedValue(null);

      await expect(service.refresh('invalid-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for revoked refresh token', async () => {
      const revokedToken = {
        ...mockRefreshToken,
        revokedAt: new Date(),
      };

      entityManager.findOne.mockResolvedValue(revokedToken);

      await expect(service.refresh('revoked-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for expired refresh token', async () => {
      const expiredToken = {
        ...mockRefreshToken,
        expiresAt: new Date(Date.now() - 1000), // past date
      };

      entityManager.findOne.mockResolvedValue(expiredToken);

      await expect(service.refresh('expired-token')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should logout successfully with valid refresh token', async () => {
      const validRefreshTokenEntity = {
        ...mockRefreshToken,
        revokedAt: null,
      };

      entityManager.findOne.mockResolvedValue(validRefreshTokenEntity);
      entityManager.flush.mockResolvedValue(undefined);

      const result = await service.logout('valid-refresh-token');

      expect(result).toEqual({ success: true });
      expect(validRefreshTokenEntity.revokedAt).toBeInstanceOf(Date);
      expect(entityManager.flush).toHaveBeenCalled();
    });

    it('should handle logout with non-existent refresh token gracefully', async () => {
      entityManager.findOne.mockResolvedValue(null);

      const result = await service.logout('non-existent-token');

      expect(result).toEqual({ success: true });
      expect(entityManager.flush).not.toHaveBeenCalled();
    });

    it('should handle logout with already revoked token gracefully', async () => {
      const revokedToken = {
        ...mockRefreshToken,
        revokedAt: new Date(),
      };

      entityManager.findOne.mockResolvedValue(revokedToken);

      const result = await service.logout('already-revoked-token');

      expect(result).toEqual({ success: true });
      expect(entityManager.flush).not.toHaveBeenCalled();
    });
  });

  describe('linkIdentity', () => {
    beforeEach(() => {
      entityManager.getReference.mockImplementation((entity, id) => ({ id }) as any);
      entityManager.flush.mockResolvedValue(undefined);
    });

    it('should link new identity successfully', async () => {
      entityManager.findOne.mockResolvedValue(null); // no existing identity
      entityManager.create.mockImplementation((entity, data) => ({ ...data }) as any);

      const result = await service.linkIdentity(1, 'wechat', 'wx123', 'some-code');

      expect(entityManager.findOne).toHaveBeenCalledWith(AuthIdentity, {
        provider: 'wechat',
        identifier: 'wx123',
      });
      expect(entityManager.create).toHaveBeenCalledWith(AuthIdentity, {
        user: { id: 1 },
        provider: 'wechat',
        identifier: 'wx123',
        secretHash: undefined,
        verified: true,
      });
      expect(result).toEqual({ success: true });
    });

    it('should throw ConflictException for existing identity', async () => {
      entityManager.findOne.mockResolvedValue(mockAuthIdentity);

      await expect(
        service.linkIdentity(1, 'password', 'test@example.com', 'password123'),
      ).rejects.toThrow(ConflictException);
    });

    it('should link password identity with credential', async () => {
      entityManager.findOne.mockResolvedValue(null);
      entityManager.create.mockImplementation((entity, data) => ({ ...data }) as any);

      const result = await service.linkIdentity(
        1,
        'password',
        'new@example.com',
        'newPassword123!',
      );

      expect(entityManager.create).toHaveBeenCalledWith(AuthIdentity, {
        user: { id: 1 },
        provider: 'password',
        identifier: 'new@example.com',
        secretHash: expect.stringMatching(/^\$argon2id\$/), // Argon2id hash
        verified: false, // password providers need verification
      });
      expect(result).toEqual({ success: true });
    });

    it('should throw BadRequestException for password provider without credential', async () => {
      entityManager.findOne.mockResolvedValue(null);

      await expect(service.linkIdentity(1, 'password', 'new@example.com')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('checkRateLimits', () => {
    it('should pass when under rate limit', async () => {
      redisService.incrementRateLimit.mockResolvedValue({
        count: 3,
        remaining: 2,
        resetTime: Date.now() + 60000,
      });

      await expect(
        servicePrivate.checkRateLimits('192.168.1.1', 'test@example.com'),
      ).resolves.not.toThrow();

      expect(redisService.incrementRateLimit).toHaveBeenCalledWith(
        'login:id:test@example.com',
        5,
        60,
      );
      expect(redisService.incrementRateLimit).toHaveBeenCalledWith('login:ip:192.168.1.1', 5, 60);
    });

    it('should throw HttpException when identifier rate limit exceeded', async () => {
      redisService.incrementRateLimit.mockResolvedValueOnce({
        count: 6,
        remaining: 0,
        resetTime: Date.now() + 60000,
      });

      await expect(
        servicePrivate.checkRateLimits('192.168.1.1', 'test@example.com'),
      ).rejects.toThrow(HttpException);
    });

    it('should throw HttpException when IP rate limit exceeded', async () => {
      redisService.incrementRateLimit
        .mockResolvedValueOnce({ count: 3, remaining: 2, resetTime: Date.now() + 60000 }) // identifier OK
        .mockResolvedValueOnce({ count: 6, remaining: 0, resetTime: Date.now() + 60000 }); // IP exceeded

      await expect(
        servicePrivate.checkRateLimits('192.168.1.1', 'test@example.com'),
      ).rejects.toThrow(HttpException);
    });

    it('should work without IP address', async () => {
      redisService.incrementRateLimit.mockResolvedValue({
        count: 2,
        remaining: 3,
        resetTime: Date.now() + 60000,
      });

      await expect(
        servicePrivate.checkRateLimits(undefined, 'test@example.com'),
      ).resolves.not.toThrow();

      expect(redisService.incrementRateLimit).toHaveBeenCalledTimes(1);
      expect(redisService.incrementRateLimit).toHaveBeenCalledWith(
        'login:id:test@example.com',
        5,
        60,
      );
    });
  });

  describe('ensureNotLocked', () => {
    it('should pass when account is not locked', async () => {
      redisService.get.mockResolvedValue(null);

      await expect(servicePrivate.ensureNotLocked('test@example.com')).resolves.not.toThrow();
    });

    it('should throw ForbiddenException when account is locked', async () => {
      redisService.get.mockResolvedValue('1');

      await expect(servicePrivate.ensureNotLocked('test@example.com')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('registerFailure and clearFailures', () => {
    it('should track failures and lock account after threshold', async () => {
      redisService.get.mockResolvedValue(4); // 4 previous failures

      await servicePrivate.registerFailure('test@example.com');

      expect(redisService.set).toHaveBeenCalledWith('auth:fail:test@example.com', 5, 600);
      expect(redisService.set).toHaveBeenCalledWith('auth:lock:test@example.com', 1, 600);
    });

    it('should clear failures on successful login', async () => {
      await servicePrivate.clearFailures('test@example.com');

      expect(redisService.delete).toHaveBeenCalledWith('auth:fail:test@example.com');
    });
  });
});
