import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import type { RegisterDto } from './dto/register.dto';
import type { LoginDto } from './dto/login.dto';
import type { LinkIdentityDto } from './dto/link-identity.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
      refresh: jest.fn(),
      logout: jest.fn(),
      linkIdentity: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    controller = new AuthController(authService);
  });

  describe('register', () => {
    it('should forward registration payload with request ip', async () => {
      const dto = {
        provider: 'password',
        identifier: 'user@example.com',
        credential: 'Passw0rd!',
        profile: { displayName: 'Tester' },
        role: 'fan',
      } satisfies RegisterDto;
      const req = { ip: '10.0.0.1' };
      const expected = { userId: 1, roles: ['fan'] as ('fan' | 'creator')[] };
      authService.register.mockResolvedValue(expected);

      const result = await controller.register(dto, req);

      expect(authService.register).toHaveBeenCalledWith(
        dto.provider,
        dto.identifier,
        dto.credential,
        dto.profile,
        dto.role,
        '10.0.0.1',
      );
      expect(result).toEqual(expected);
    });
  });

  describe('login', () => {
    it('should delegate login to AuthService', async () => {
      const dto = {
        provider: 'password',
        identifier: 'user@example.com',
        credential: 'Passw0rd!',
      } satisfies LoginDto;
      const expected = { accessToken: 'at', refreshToken: 'rt', userId: 1 };
      authService.login.mockResolvedValue(expected);

      const result = await controller.login(dto, { ip: '127.0.0.1' });

      expect(authService.login).toHaveBeenCalledWith(
        dto.provider,
        dto.identifier,
        dto.credential,
        '127.0.0.1',
      );
      expect(result).toEqual(expected);
    });
  });

  describe('refresh', () => {
    it('should use top-level refreshToken when provided', async () => {
      const req = { refreshToken: 'explicit-token' };
      const expected = { accessToken: 'new', refreshToken: 'rotated' };
      authService.refresh.mockResolvedValue(expected);

      const result = await controller.refresh(req);

      expect(authService.refresh).toHaveBeenCalledWith('explicit-token');
      expect(result).toEqual(expected);
    });

    it('should fall back to request body refreshToken', async () => {
      const req = { body: { refreshToken: 'body-token' } };
      authService.refresh.mockResolvedValue({ accessToken: 'A', refreshToken: 'B' });

      await controller.refresh(req);

      expect(authService.refresh).toHaveBeenCalledWith('body-token');
    });
  });

  describe('logout', () => {
    it('should call AuthService.logout with body token', async () => {
      authService.logout.mockResolvedValue({ success: true });

      const result = await controller.logout('to-revoke');

      expect(authService.logout).toHaveBeenCalledWith('to-revoke');
      expect(result).toEqual({ success: true });
    });
  });

  describe('linkIdentity', () => {
    it('should parse user id and delegate to service', async () => {
      const dto = {
        provider: 'wechat',
        identifier: 'wx-123',
        credential: 'code',
      } satisfies LinkIdentityDto;
      const req = { user: { userId: '21' } };
      authService.linkIdentity.mockResolvedValue({ success: true });

      const result = await controller.linkIdentity(dto, req);

      expect(authService.linkIdentity).toHaveBeenCalledWith(
        21,
        dto.provider,
        dto.identifier,
        dto.credential,
      );
      expect(result).toEqual({ success: true });
    });

    it('should handle numeric sub field when userId missing', async () => {
      const dto = {
        provider: 'password',
        identifier: 'new@example.com',
        credential: 'secret',
      } satisfies LinkIdentityDto;
      const req = { user: { sub: 55 } };
      authService.linkIdentity.mockResolvedValue({ success: true });

      await controller.linkIdentity(dto, req);

      expect(authService.linkIdentity).toHaveBeenCalledWith(
        55,
        dto.provider,
        dto.identifier,
        dto.credential,
      );
    });
  });
});
