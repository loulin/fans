import { NextResponse, type NextRequest } from 'next/server';

import { isApiClientError, parseApiErrorBody } from '../../../../lib/api/error-helpers';
import { authControllerLogin, type LoginDto } from '../../../../lib/api-client';
import { setTokenCookies } from '../../../../lib/auth/cookies';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const rawBody: unknown = await req.json();
    const body = rawBody as LoginDto;

    const result = await authControllerLogin({
      body,
    });

    // Handle successful response
    if (result.data) {
      const { accessToken, refreshToken } = result.data;
      if (!accessToken || !refreshToken) {
        return NextResponse.json(
          {
            code: 'INVALID_RESPONSE',
            message: 'Invalid response from server',
          },
          { status: 500 },
        );
      }

      // Set authentication cookies
      await setTokenCookies(accessToken, refreshToken);
      return NextResponse.json({ ok: true });
    }

    // This shouldn't happen with the generated client, but just in case
    return NextResponse.json(
      {
        code: 'UNEXPECTED_RESPONSE',
        message: 'Unexpected response format',
      },
      { status: 500 },
    );
  } catch (error: unknown) {
    // Handle API errors from generated client
    if (isApiClientError(error)) {
      const apiError = parseApiErrorBody(error.body);
      return NextResponse.json(
        {
          code: apiError?.code ?? 'UNKNOWN_ERROR',
          message: apiError?.message ?? 'Login failed',
          details: apiError?.details ?? null,
        },
        { status: typeof error.status === 'number' ? error.status : 500 },
      );
    }

    // Handle other errors (network, parsing, etc.)
    const fallbackCode =
      error instanceof Error && error.name === 'TypeError' ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR';
    const message = error instanceof Error ? error.message : 'Login error';
    return NextResponse.json(
      {
        code: fallbackCode,
        message,
      },
      { status: 500 },
    );
  }
}
