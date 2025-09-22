// Jest globals are available in test environment
import { renderHook, act, waitFor } from '@testing-library/react';
import type { ApiError } from '@fans/api-client';
import type { UserWithRoles } from '../../api/user';
import { useUser } from '../useUser';

// Import the mocked functions
import { getCurrentUser, logoutUser } from '../../api/user';
import { subscribeSessionEvents } from '../../session-events';

// Mock the user API module
jest.mock('../../api/user', () => ({
  getCurrentUser: jest.fn(),
  logoutUser: jest.fn(),
}));

jest.mock('../../session-events', () => ({
  subscribeSessionEvents: jest.fn(),
}));

const mockGetCurrentUser = getCurrentUser as jest.MockedFunction<typeof getCurrentUser>;
const mockLogoutUser = logoutUser as jest.MockedFunction<typeof logoutUser>;
const mockSubscribeSessionEvents = subscribeSessionEvents as jest.MockedFunction<
  typeof subscribeSessionEvents
>;

// Mock window.location.href
Object.defineProperty(window, 'location', {
  value: {
    href: '',
  },
  writable: true,
});

describe('useUser hook', () => {
  let sessionCallbacks: Array<() => void> = [];

  beforeEach(() => {
    jest.clearAllMocks();
    window.location.href = '';
    sessionCallbacks = [];
    mockSubscribeSessionEvents.mockImplementation((callback) => {
      sessionCallbacks.push(callback);
      return () => {
        sessionCallbacks = sessionCallbacks.filter((cb) => cb !== callback);
      };
    });
  });

  const mockUser: UserWithRoles = {
    id: 123,
    profile: {
      displayName: 'Test User',
    },
    status: 'active',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
    roles: ['fan'],
  };

  const mockError: ApiError = {
    code: 'UNAUTHORIZED',
    message: 'Unauthorized access',
  };

  it('loads user data successfully on mount', async () => {
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBeNull();
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.error).toBeNull();
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.roles).toEqual(['fan']);
    expect(mockGetCurrentUser).toHaveBeenCalledTimes(1);
  });

  it('handles authentication error on mount', async () => {
    mockGetCurrentUser.mockResolvedValueOnce({
      user: null,
      error: mockError,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(result.current.error).toEqual(mockError);
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.roles).toEqual([]);
  });

  it('handles network error during user fetch', async () => {
    mockGetCurrentUser.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(result.current.error).toEqual({
      code: 'UNKNOWN_ERROR',
      message: '获取用户信息时发生未知错误',
    });
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.roles).toEqual([]);
  });

  it('performs successful logout', async () => {
    // Setup initial user state
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Mock successful logout
    mockLogoutUser.mockResolvedValueOnce({
      success: true,
      error: null,
    });

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.roles).toEqual([]);
    expect(window.location.href).toBe('/login');
    expect(mockLogoutUser).toHaveBeenCalledTimes(1);
  });

  it('handles logout error', async () => {
    // Setup initial user state
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Mock failed logout
    const logoutError: ApiError = {
      code: 'LOGOUT_FAILED',
      message: 'Logout failed',
    };

    mockLogoutUser.mockResolvedValueOnce({
      success: false,
      error: logoutError,
    });

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toEqual(mockUser); // User should remain
    expect(result.current.error).toEqual(logoutError);
    expect(result.current.roles).toEqual(mockUser.roles ?? []);
    expect(window.location.href).toBe(''); // No redirect
  });

  it('handles logout exception', async () => {
    // Setup initial user state
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Mock logout exception
    mockLogoutUser.mockRejectedValueOnce(new Error('Network error'));

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.error).toEqual({
      code: 'LOGOUT_ERROR',
      message: '登出时发生未知错误',
    });
    expect(result.current.roles).toEqual(mockUser.roles ?? []);
  });

  it('refreshes user data', async () => {
    // Initial load
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Setup refresh response
    const updatedUser: UserWithRoles = {
      ...mockUser,
      profile: {
        ...mockUser.profile!,
        displayName: 'Updated User',
      },
    };

    mockGetCurrentUser.mockResolvedValueOnce({
      user: updatedUser,
      error: null,
      sessionRotated: false,
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.user).toEqual(updatedUser);
    expect(result.current.roles).toEqual(updatedUser.roles ?? []);
    expect(mockGetCurrentUser).toHaveBeenCalledTimes(2);
  });

  it('sets loading state correctly during operations', async () => {
    mockGetCurrentUser.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => resolve({ user: mockUser, error: null, sessionRotated: false }), 100);
        }),
    );

    const { result } = renderHook(() => useUser());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Test loading state during refresh
    mockGetCurrentUser.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => resolve({ user: mockUser, error: null, sessionRotated: false }), 50);
        }),
    );

    act(() => {
      result.current.refresh();
    });

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it('calculates isAuthenticated correctly', async () => {
    // Test with user and no error
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    // Test with user but with error
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: mockError,
      sessionRotated: false,
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.isAuthenticated).toBe(false);

    // Test with no user
    mockGetCurrentUser.mockResolvedValueOnce({
      user: null,
      error: null,
      sessionRotated: false,
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.isAuthenticated).toBe(false);
  });

  it('sets session notice when rotation flag is returned', async () => {
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: true,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.sessionNotice).toBe(true);

    act(() => {
      result.current.acknowledgeSessionNotice();
    });

    expect(result.current.sessionNotice).toBe(false);
  });

  it('refreshes user when session event is emitted', async () => {
    mockGetCurrentUser.mockResolvedValueOnce({
      user: mockUser,
      error: null,
      sessionRotated: false,
    });

    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const updatedUser: UserWithRoles = { ...mockUser, roles: ['creator', 'fan'] };
    mockGetCurrentUser.mockResolvedValueOnce({
      user: updatedUser,
      error: null,
      sessionRotated: false,
    });

    await act(async () => {
      sessionCallbacks.forEach((cb) => cb());
    });

    await waitFor(() => {
      expect(result.current.user).toEqual(updatedUser);
    });
    expect(result.current.sessionNotice).toBe(true);
  });
});
