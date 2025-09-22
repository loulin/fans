'use client';

import type { ApiError, UserInfoDto } from '@fans/api-client';
import {
  useCallback, useEffect, useMemo, useState,
} from 'react';

import { getCurrentUser, logoutUser, UserWithRoles } from '../api/user';
import { subscribeSessionEvents } from '../session-events';

interface UseUserResult {
  user: UserInfoDto | null;
  loading: boolean;
  error: ApiError | null;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  isAuthenticated: boolean;
  roles: string[];
  hasRole: (role: string) => boolean;
  sessionNotice: boolean;
  acknowledgeSessionNotice: () => void;
}

const createUnknownError = (message: string): ApiError => ({
  code: 'UNKNOWN_ERROR',
  message,
});

export function useUser(): UseUserResult {
  const [user, setUser] = useState<UserWithRoles | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [sessionNotice, setSessionNotice] = useState(false);

  const fetchUser = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCurrentUser();
      setUser(result.user);
      setError(result.error);
      if (result.sessionRotated) {
        setSessionNotice(true);
      }
    } catch {
      setError(createUnknownError('获取用户信息时发生未知错误'));
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const result = await logoutUser();

      if (result.success) {
        setUser(null);
        // 登出成功后重定向到登录页面
        window.location.href = '/login';
      } else {
        setError(result.error);
      }
    } catch {
      setError({
        code: 'LOGOUT_ERROR',
        message: '登出时发生未知错误',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback((): Promise<void> => fetchUser(), [fetchUser]);

  useEffect(() => {
    fetchUser().catch(() => {
      // noop: fetchUser already updates error state
    });
  }, [fetchUser]);

  useEffect(() => {
    const unsubscribe = subscribeSessionEvents(() => {
      setSessionNotice(true);
      fetchUser().catch(() => {
        // fetchUser already handles error state
      });
    });
    return unsubscribe;
  }, [fetchUser]);

  const roles = useMemo(() => user?.roles ?? [], [user?.roles]);
  const hasRole = useCallback((role: string) => roles.includes(role), [roles]);

  const acknowledgeSessionNotice = useCallback(() => {
    setSessionNotice(false);
  }, []);

  return {
    user,
    loading,
    error,
    logout,
    refresh,
    isAuthenticated: !!user && !error,
    roles,
    hasRole,
    sessionNotice,
    acknowledgeSessionNotice,
  };
}
