import type { UserInfoDto, ApiError } from '@fans/api-client';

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
export async function getCurrentUser(): Promise<{
  user: UserInfoDto | null;
  error: ApiError | null;
}> {
  try {
    // 首先尝试刷新会话以确保token是有效的
    const refreshResponse = await fetch('/api/session/refresh', {
      method: 'POST',
      credentials: 'include',
    });

    if (!refreshResponse.ok) {
      if (refreshResponse.status === 401) {
        return { user: null, error: { code: 'UNAUTHORIZED', message: '用户未登录或会话已过期' } };
      }
      const errorData = (await parseJsonSafely(refreshResponse)) as ApiError['details'];
      return {
        user: null,
        error: buildNetworkError('网络请求失败', errorData),
      };
    }

    // 刷新成功，现在尝试从cookie中读取token并解析用户ID
    // 由于这是客户端代码，我们通过一个API端点来获取用户ID
    const userResponse = await fetch('/api/session/user', {
      method: 'GET',
      credentials: 'include',
    });

    if (!userResponse.ok) {
      if (userResponse.status === 401) {
        return { user: null, error: { code: 'UNAUTHORIZED', message: '用户未登录或会话已过期' } };
      }
      const errorData = (await parseJsonSafely(userResponse)) as ApiError['details'];
      return {
        user: null,
        error: buildNetworkError('无法获取用户信息', errorData),
      };
    }

    const userPayload = await parseJsonSafely(userResponse);
    const rawUserId =
      typeof userPayload === 'object' && userPayload !== null && 'userId' in userPayload
        ? (userPayload as Record<string, unknown>).userId
        : undefined;
    const userId = typeof rawUserId === 'number' ? rawUserId : Number(rawUserId);

    if (Number.isInteger(userId)) {
      const displayName =
        typeof userPayload === 'object' &&
        userPayload !== null &&
        'displayName' in userPayload &&
        typeof (userPayload as Record<string, unknown>).displayName === 'string'
          ? ((userPayload as Record<string, unknown>).displayName as string)
          : `用户 ${userId}`;
      // 返回基本用户信息，具体信息需要后端支持
      const basicUser: UserInfoDto = {
        id: userId,
        status: 'active' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        profile: {
          displayName,
        },
      };

      return { user: basicUser, error: null };
    }

    return { user: null, error: { code: 'INVALID_RESPONSE', message: '无效的响应数据' } };
  } catch {
    return {
      user: null,
      error: buildNetworkError('网络连接失败'),
    };
  }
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
