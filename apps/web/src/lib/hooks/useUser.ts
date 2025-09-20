'use client';

import type { UserInfoDto, ApiError } from '@fans/api-client';
import { useState, useEffect, useCallback } from 'react';

import { getCurrentUser, logoutUser } from '../api/user';

interface UseUserResult {
  user: UserInfoDto | null;
  loading: boolean;
  error: ApiError | null;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  isAuthenticated: boolean;
}

const createUnknownError = (message: string): ApiError => ({
  code: 'UNKNOWN_ERROR',
  message,
});

export function useUser(): UseUserResult {
  const [user, setUser] = useState<UserInfoDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchUser = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCurrentUser();
      setUser(result.user);
      setError(result.error);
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

  return {
    user,
    loading,
    error,
    logout,
    refresh,
    isAuthenticated: !!user && !error,
  };
}
