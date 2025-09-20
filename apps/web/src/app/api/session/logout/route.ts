import { NextResponse } from 'next/server';

import { createServerApiClient } from '../../../../lib/api-client';
import { getRefreshTokenFromCookie, clearTokenCookies } from '../../../../lib/auth/cookies';

export async function POST(): Promise<NextResponse> {
  try {
    const refreshToken = getRefreshTokenFromCookie();

    // Always clear cookies first, regardless of API call success
    clearTokenCookies();

    // If we have a refresh token, try to notify the server
    if (refreshToken) {
      // Use direct fetch call since the generated client doesn't handle body correctly for logout
      const apiClient = createServerApiClient();
      await apiClient.post({
        url: '/api/v1/auth/logout',
        body: { refreshToken },
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    // Always clear cookies and return success for logout operations
    clearTokenCookies();
    return NextResponse.json({ ok: true });
  }
}
