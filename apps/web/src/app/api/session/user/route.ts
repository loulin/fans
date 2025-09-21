import { NextResponse } from 'next/server';

import { getAccessTokenFromCookie, apiBase } from '@/lib/auth/cookies';

export async function GET(): Promise<NextResponse> {
  const at = await getAccessTokenFromCookie();

  if (!at) {
    return NextResponse.json({ code: 'UNAUTHORIZED', message: 'No access token' }, { status: 401 });
  }

  try {
    const response = await fetch(`${apiBase()}/api/v1/users/me`, {
      headers: {
        Authorization: `Bearer ${at}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const nextResponse = NextResponse.json(
        errorBody ?? { code: 'UNKNOWN_ERROR', message: 'Failed to fetch user' },
        {
          status: response.status,
        },
      );
      const rotated = response.headers.get('x-session-rotated');
      if (rotated) {
        nextResponse.headers.set('x-session-rotated', rotated);
      }
      return nextResponse;
    }

    const payload = await response.json();
    const nextResponse = NextResponse.json(payload, { status: response.status });
    const rotated = response.headers.get('x-session-rotated');
    if (rotated) {
      nextResponse.headers.set('x-session-rotated', rotated);
    }
    return nextResponse;
  } catch (error) {
    return NextResponse.json(
      {
        code: 'NETWORK_ERROR',
        message: error instanceof Error ? error.message : 'Failed to fetch current user',
      },
      { status: 500 },
    );
  }
}
