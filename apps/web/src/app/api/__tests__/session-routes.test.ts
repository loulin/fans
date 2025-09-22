import { GET as getSessionUser } from '../session/user/route';
import { POST as postRegister } from '../session/register/route';
import { POST as postRefresh } from '../session/refresh/route';
import { POST as postUpgrade } from '../roles/upgrade/route';

jest.mock('next/server', () => {
  class MockNextResponse {
    private readonly body: unknown;

    public readonly status: number;

    private readonly internalHeaders = new Map<string, string>();

    public readonly headers: {
      set: (key: string, value: string) => void;
      get: (key: string) => string | null;
    };

    constructor(body: unknown, init?: { status?: number }) {
      this.body = body;
      this.status = init?.status ?? 200;
      this.headers = {
        set: (key: string, value: string) => {
          this.internalHeaders.set(key.toLowerCase(), value);
        },
        get: (key: string) => this.internalHeaders.get(key.toLowerCase()) ?? null,
      };
    }

    static json(body: unknown, init?: { status?: number }) {
      return new MockNextResponse(body, init);
    }

    json(): Promise<unknown> {
      return Promise.resolve(this.body);
    }
  }

  return { NextResponse: MockNextResponse };
});

jest.mock('@/lib/auth/cookies', () => ({
  getAccessTokenFromCookie: jest.fn(),
  apiBase: () => 'https://api.dev',
  getRefreshTokenFromCookie: jest.fn(),
  setTokenCookies: jest.fn(),
  clearTokenCookies: jest.fn(),
}));

jest.mock('@/lib/api-client', () => ({
  authControllerRegister: jest.fn(),
  authControllerRefresh: jest.fn(),
}));

jest.mock('@/lib/api/error-helpers', () => ({
  isApiClientError: (value: unknown) => Boolean((value as any)?.isApiError),
  parseApiErrorBody: (body: any) => body,
}));

const {
  getAccessTokenFromCookie, getRefreshTokenFromCookie, setTokenCookies, clearTokenCookies,
} =
  jest.requireMock('@/lib/auth/cookies');
const { authControllerRegister, authControllerRefresh } = jest.requireMock('@/lib/api-client');

describe('session user route', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    (global as any).fetch = jest.fn();
  });

  it('returns 401 when access token missing', async () => {
    getAccessTokenFromCookie.mockResolvedValue(null);

    const response = await getSessionUser();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ code: 'UNAUTHORIZED', message: 'No access token' });
  });

  it('forwards headers and payload when upstream success', async () => {
    getAccessTokenFromCookie.mockResolvedValue('token-123');
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, roles: ['fan'] }),
      headers: {
        get: (key: string) => (key.toLowerCase() === 'x-session-rotated' ? 'true' : null),
      },
    });

    const response = await getSessionUser();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 1, roles: ['fan'] });
    expect((response as any).headers.get('x-session-rotated')).toBe('true');
  });
});

describe('session register route', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('rejects missing required fields', async () => {
    const response = await postRegister({ json: async () => ({}) } as any);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ code: 'VALIDATION_FAILED', message: '缺少必填字段' });
  });

  it('returns API error body when client call fails', async () => {
    authControllerRegister.mockRejectedValue({
      isApiError: true,
      status: 422,
      body: { code: 'REGISTER_FAILED', message: '邮箱已存在' },
    });

    const response = await postRegister({
      json: async () => ({
        email: 'fan@example.com',
        password: 'Passw0rd!',
        role: 'fan',
      }),
    } as any);
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      code: 'REGISTER_FAILED',
      message: '邮箱已存在',
      details: null,
    });
  });
});

describe('session refresh route', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('returns 401 when refresh token missing', async () => {
    getRefreshTokenFromCookie.mockResolvedValue(null);

    const response = await postRefresh();
    expect(response.status).toBe(401);
    expect(clearTokenCookies).toHaveBeenCalled();
    expect(await response.json()).toEqual({ error: 'No refresh token' });
  });

  it('rotates tokens when refresh succeeds', async () => {
    getRefreshTokenFromCookie.mockResolvedValue('rt_123');
    const refreshResult = { data: { accessToken: 'new-at', refreshToken: 'new-rt' } };
    authControllerRefresh.mockResolvedValue(refreshResult);

    const response = await postRefresh();

    expect(response.status).toBe(200);
    expect(setTokenCookies).toHaveBeenCalledWith('new-at', 'new-rt');
    expect(await response.json()).toEqual({ ok: true });
  });

  it('clears cookies when refresh fails with API error', async () => {
    getRefreshTokenFromCookie.mockResolvedValue('rt_456');
    authControllerRefresh.mockRejectedValue({
      isApiError: true,
      status: 403,
      body: { message: 'Refresh failed' },
    });

    const response = await postRefresh();

    expect(clearTokenCookies).toHaveBeenCalled();
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: 'Refresh failed' });
  });
});

describe('role upgrade route', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    (global as any).fetch = jest.fn();
  });

  it('returns 401 when user not authenticated', async () => {
    getAccessTokenFromCookie.mockResolvedValue(null);
    const response = await postUpgrade({
      json: async () => ({ displayName: 'A', domain: '插画', portfolioLinks: ['https://e.com'] }),
    } as any);
    expect(response.status).toBe(401);
  });

  it('validates payload before forwarding to API', async () => {
    getAccessTokenFromCookie.mockResolvedValue('token');
    const response = await postUpgrade({
      json: async () => ({ displayName: '', domain: '', portfolioLinks: [] }),
    } as any);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      code: 'VALIDATION_FAILED',
      message: '请填写完整的创作者申请信息',
    });
  });

  it('passes through API response and rotation header', async () => {
    getAccessTokenFromCookie.mockResolvedValue('token');
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1, status: 'submitted' }),
      headers: {
        get: (key: string) => (key.toLowerCase() === 'x-session-rotated' ? 'true' : null),
      },
    });

    const response = await postUpgrade({
      json: async () => ({
        displayName: '创作者',
        domain: '音乐',
        portfolioLinks: ['https://portfolio'],
      }),
    } as any);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: 1, status: 'submitted' });
    expect((response as any).headers.get('x-session-rotated')).toBe('true');
  });
});
