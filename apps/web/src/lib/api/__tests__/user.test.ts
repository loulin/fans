import { getCurrentUser, logoutUser } from '../user';
import { notifySessionRotated, notifyForbiddenAccess } from '../../session-events';

describe('user API helpers', () => {
  beforeEach(() => {
    (global as any).fetch = jest.fn();
    jest.resetAllMocks();
  });

  it('fetches current user and surfaces rotation flag', async () => {
    const fetchMock = global.fetch as jest.MockedFunction<typeof fetch>;
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true }),
        headers: {
          get: (key: string) => (key.toLowerCase() === 'x-session-rotated' ? 'true' : null),
        },
      } as any)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 99, roles: ['fan'] }),
        headers: {
          get: (key: string) => (key.toLowerCase() === 'x-session-rotated' ? 'true' : null),
        },
      } as any);

    const result = await getCurrentUser();

    expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/session/refresh', expect.any(Object));
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/session/user', expect.any(Object));
    expect(result.sessionRotated).toBe(true);
    expect(result.user).toMatchObject({ id: 99, roles: ['fan'] });
    expect(notifySessionRotated).toHaveBeenCalledTimes(2);
  });

  it('returns unauthorized error when refresh fails with 401', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: { get: () => null },
      json: async () => ({ code: 'UNAUTHORIZED' }),
    });

    const result = await getCurrentUser();

    expect(result.error).toEqual({ code: 'UNAUTHORIZED', message: '用户未登录或会话已过期' });
    expect(result.user).toBeNull();
  });

  it('notifies forbidden access when user endpoint blocks request', async () => {
    const fetchMock = global.fetch as jest.MockedFunction<typeof fetch>;
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true }),
        headers: { get: () => null },
      } as any)
      .mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ code: 'FORBIDDEN', message: 'nope' }),
        headers: { get: () => null },
      } as any);

    await getCurrentUser();

    expect(notifyForbiddenAccess).toHaveBeenCalled();
  });

  it('performs logout successfully', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => ({}) });

    const result = await logoutUser();

    expect(fetch).toHaveBeenCalledWith('/api/session/logout', expect.any(Object));
    expect(result).toEqual({ success: true, error: null });
  });

  it('exposes logout error details when request fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Boom' }),
    });

    const result = await logoutUser();
    expect(result.success).toBe(false);
    expect(result.error).toMatchObject({ code: 'LOGOUT_FAILED', message: '登出失败' });
  });
});

jest.mock('../../session-events', () => ({
  notifySessionRotated: jest.fn(),
  notifyForbiddenAccess: jest.fn(),
}));
