import { NextResponse, type NextRequest } from 'next/server';

import { isApiClientError, parseApiErrorBody } from '../../../../../src/lib/api/error-helpers';
import { authControllerRefresh } from '../../../../../src/lib/api-client';
import {
  apiBase,
  getAccessTokenFromCookie,
  getRefreshTokenFromCookie,
  setTokenCookies,
  clearTokenCookies,
} from '../../../../../src/lib/auth/cookies';

async function forward(
  req: NextRequest,
  url: string,
  at?: string,
  bodyBuffer?: ArrayBuffer | null,
): Promise<NextResponse> {
  const headers: Record<string, string> = {};
  req.headers.forEach((v, k) => {
    if (!['host', 'cookie', 'authorization'].includes(k.toLowerCase())) {
      headers[k] = v;
    }
  });
  if (at) headers['Authorization'] = `Bearer ${at}`;

  const init: RequestInit = {
    method: req.method,
    headers,
    cache: 'no-store' as RequestCache,
    redirect: 'manual' as RequestRedirect,
  };

  if (bodyBuffer) {
    init.body = bodyBuffer.slice(0);
  }
  const res = await fetch(url, init);
  const buf = await res.arrayBuffer();
  const resHeaders = new Headers(res.headers);
  resHeaders.delete('set-cookie');
  return new NextResponse(buf, { status: res.status, headers: resHeaders });
}

async function refreshAccessToken(): Promise<string | NextResponse | null> {
  const refreshToken = getRefreshTokenFromCookie();
  if (!refreshToken) {
    clearTokenCookies();
    return null;
  }

  try {
    const result = await authControllerRefresh({
      headers: {
        'x-refresh-token': refreshToken,
      },
    });

    if (result.data?.accessToken && result.data?.refreshToken) {
      setTokenCookies(result.data.accessToken, result.data.refreshToken);
      return result.data.accessToken;
    }

    clearTokenCookies();
    return null;
  } catch (error: unknown) {
    clearTokenCookies();

    if (isApiClientError(error)) {
      const apiError = parseApiErrorBody(error.body);
      return NextResponse.json(
        {
          code: apiError?.code ?? 'INVALID_REFRESH_TOKEN',
          message: apiError?.message ?? 'Failed to refresh session',
          details: apiError?.details ?? null,
        },
        { status: typeof error.status === 'number' ? error.status : 401 },
      );
    }

    return NextResponse.json(
      {
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Failed to refresh session',
      },
      { status: 401 },
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { path: string[] } },
): Promise<NextResponse> {
  const path = params.path.join('/');
  const at = getAccessTokenFromCookie();
  const base = apiBase();
  const shouldIncludeBody = !['GET', 'HEAD'].includes(req.method);
  const originalBody = shouldIncludeBody ? await req.arrayBuffer() : null;

  let resp = await forward(req, `${base}/api/v1/${path}`, at, originalBody);
  if (resp.status === 401) {
    const refreshResult = await refreshAccessToken();

    if (refreshResult instanceof NextResponse) {
      return refreshResult;
    }

    if (refreshResult) {
      resp = await forward(req, `${base}/api/v1/${path}`, refreshResult, originalBody);
    }
  }
  return resp;
}

export const POST = GET;
export const PUT = GET;
export const PATCH = GET;
export const DELETE = GET;
