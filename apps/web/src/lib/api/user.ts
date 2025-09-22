import type { UserInfoDto, ApiError } from '@fans/api-client';

import { notifyForbiddenAccess, notifySessionRotated } from '../session-events';

export type UserWithRoles = UserInfoDto & { roles?: string[] };

export type CurrentUserResult = {
  user: UserWithRoles | null;
  error: ApiError | null;
  sessionRotated: boolean;
  status?: number;
};

const parseJsonSafely = async (response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const buildNetworkError = (message: string, details?: ApiError['details']): ApiError => ({
  code: 'NETWORK_ERROR',
  message,
  details,
});

/**
 * 获取当前用户信息
 * 通过读取当前的JWT token来获取用户ID，并构造基本的用户信息
 * 由于后端目前没有专门的 /me 端点，我们先使用JWT中的信息
 */
let inFlightCurrentUserRequest: Promise<CurrentUserResult> | null = null;

export async function getCurrentUser(): Promise<CurrentUserResult> {
  if (inFlightCurrentUserRequest) {
    return inFlightCurrentUserRequest;
  }

  const request = (async (): Promise<CurrentUserResult> => {
    try {
      let sessionRotated = false;
      // 首先尝试刷新会话以确保token是有效的
      const refreshResponse = await fetch('/api/session/refresh', {
        method: 'POST',
        credentials: 'include',
      });

      if (refreshResponse.headers.get('x-session-rotated') === 'true') {
        notifySessionRotated();
        sessionRotated = true;
      }

      if (!refreshResponse.ok) {
        if (refreshResponse.status === 401) {
          return {
            user: null,
            error: { code: 'UNAUTHORIZED', message: '用户未登录或会话已过期' },
            sessionRotated,
            status: refreshResponse.status,
          };
        }
        const errorData = (await parseJsonSafely(refreshResponse)) as ApiError['details'];
        return {
          user: null,
          error: buildNetworkError('网络请求失败', errorData),
          sessionRotated,
          status: refreshResponse.status,
        };
      }

      // 刷新成功，现在尝试从cookie中读取token并解析用户ID
      // 由于这是客户端代码，我们通过一个API端点来获取用户ID
      const userResponse = await fetch('/api/session/user', {
        method: 'GET',
        credentials: 'include',
      });

      if (userResponse.headers.get('x-session-rotated') === 'true') {
        notifySessionRotated();
        sessionRotated = true;
      }

      if (!userResponse.ok) {
        if (userResponse.status === 401) {
          return {
            user: null,
            error: { code: 'UNAUTHORIZED', message: '用户未登录或会话已过期' },
            sessionRotated,
            status: userResponse.status,
          };
        }
        if (userResponse.status === 403) {
          notifyForbiddenAccess();
        }
        const errorData = (await parseJsonSafely(userResponse)) as ApiError['details'];
        return {
          user: null,
          error: buildNetworkError('无法获取用户信息', errorData),
          sessionRotated,
          status: userResponse.status,
        };
      }

      const userPayload = await parseJsonSafely(userResponse);

      if (
        typeof userPayload === 'object' &&
        userPayload !== null &&
        'id' in userPayload &&
        typeof (userPayload as Record<string, unknown>).id === 'number'
      ) {
        const source = userPayload as {
          id: number;
          status?: string;
          createdAt?: string;
          updatedAt?: string;
          profile?: UserInfoDto['profile'];
          roles?: string[];
        };

        const user: UserWithRoles = {
          id: source.id,
          status: (source.status as UserInfoDto['status']) ?? 'active',
          createdAt: source.createdAt ?? new Date().toISOString(),
          updatedAt: source.updatedAt ?? new Date().toISOString(),
          profile: source.profile,
          roles: Array.isArray(source.roles) ? source.roles : [],
        };

        return {
          user,
          error: null,
          sessionRotated,
          status: userResponse.status,
        };
      }

      return {
        user: null,
        error: { code: 'INVALID_RESPONSE', message: '无效的响应数据' },
        sessionRotated,
        status: userResponse.status,
      };
    } catch {
      return {
        user: null,
        error: buildNetworkError('网络连接失败'),
        sessionRotated: false,
      };
    }
  })();

  const sharedPromise = request.finally(() => {
    // Only clear if another call hasn't already created a new in-flight request
    if (inFlightCurrentUserRequest === sharedPromise) {
      inFlightCurrentUserRequest = null;
    }
  });

  inFlightCurrentUserRequest = sharedPromise;

  return sharedPromise;
}

/**
 * 登出函数
 */
export async function logoutUser(): Promise<{ success: boolean; error: ApiError | null }> {
  try {
    const response = await fetch('/api/session/logout', {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = (await parseJsonSafely(response)) as ApiError['details'];
      return {
        success: false,
        error: {
          code: 'LOGOUT_FAILED',
          message: '登出失败',
          details: errorData,
        },
      };
    }

    return { success: true, error: null };
  } catch {
    return {
      success: false,
      error: buildNetworkError('网络连接失败'),
    };
  }
}
