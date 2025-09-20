/**
 * API Client Configuration for Web App
 *
 * This file configures the generated API client for use in the web application.
 * It sets up the base URL and provides utilities for authenticated requests.
 */

import { configureApiClient } from '@fans/api-client';

import { getAccessTokenFromCookie, apiBase } from './auth/cookies';

/**
 * Initialize the API client with base configuration
 */
export function initializeApiClient(): void {
  configureApiClient({
    baseUrl: apiBase(),
    token: () => {
      // For server-side requests, get token from cookies
      if (typeof window === 'undefined') {
        return getAccessTokenFromCookie();
      }
      // For client-side requests, token will be handled by session cookies
      return undefined;
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

/**
 * Create a configured API client instance for server-side use
 * This is useful for API routes that need to make authenticated requests
 */
interface PostOptions {
  url: string;
  body?: unknown;
  headers?: Record<string, string>;
}

interface ApiClientError extends Error {
  status: number;
  body: unknown;
}

export function createServerApiClient(accessToken?: string): {
  post: (_options: PostOptions) => Promise<{ data: unknown; status: number }>;
} {
  // We'll use the @hey-api/client-fetch directly for now
  // since the generated client has module export issues
  return {
    async post(options: PostOptions) {
      const url = new URL(options.url, apiBase());
      const response = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          ...options.headers,
        },
        body: JSON.stringify(options.body),
      });

      if (!response.ok) {
        const error: ApiClientError = Object.assign(new Error(`HTTP ${response.status}`), {
          status: response.status,
          body: await response.json().catch(() => null),
        });
        throw error;
      }

      return {
        data: await response.json(),
        status: response.status,
      };
    },
  };
}

// Export commonly used SDK functions for convenience
export {
  authControllerLogin,
  authControllerRefresh,
  authControllerLogout,
  authControllerRegister,
  healthControllerCheckHealth,
  type LoginDto,
  type RegisterDto,
  type LoginResponseDto,
  type ApiError,
  type UserInfoDto,
} from '@fans/api-client';

// Initialize the global client when this module is imported
if (typeof window === 'undefined') {
  // Only initialize on server-side
  initializeApiClient();
}
