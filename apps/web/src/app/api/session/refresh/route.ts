import { NextResponse } from 'next/server';

import { isApiClientError, parseApiErrorBody } from '../../../../lib/api/error-helpers';
import { authControllerRefresh } from '../../../../lib/api-client';
import {
  getRefreshTokenFromCookie,
  setTokenCookies,
  clearTokenCookies,
} from '../../../../lib/auth/cookies';

export async function POST(): Promise<NextResponse> {
  try {
    const refreshToken = await getRefreshTokenFromCookie();
    if (!refreshToken) {
      await clearTokenCookies();
      return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
    }

    const result = await authControllerRefresh({
      headers: {
        'x-refresh-token': refreshToken,
      },
    });

    // Handle successful response
    if (result.data) {
      const { accessToken, refreshToken: newRefreshToken } = result.data;
      if (!accessToken || !newRefreshToken) {
        await clearTokenCookies();
        return NextResponse.json({ error: 'Invalid response from server' }, { status: 500 });
      }

      // Update cookies with new tokens
      await setTokenCookies(accessToken, newRefreshToken);
      return NextResponse.json({ ok: true });
    }

    // This shouldn't happen with the generated client, but just in case
    await clearTokenCookies();
    return NextResponse.json({ error: 'Unexpected response format' }, { status: 500 });
  } catch (error: unknown) {
    // Clear cookies on any error
    await clearTokenCookies();

    // Handle API errors from generated client
    if (isApiClientError(error)) {
      const apiError = parseApiErrorBody(error.body);
      return NextResponse.json(
        { error: apiError?.message ?? 'Refresh failed' },
        { status: typeof error.status === 'number' ? error.status : 500 },
      );
    }

    // Handle other errors (network, parsing, etc.)
    const message = error instanceof Error ? error.message : 'Refresh error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
