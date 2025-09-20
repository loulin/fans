import { cookies } from 'next/headers';

const isProd = process.env.NODE_ENV === 'production';

export const COOKIE_RT = 'rt';
export const COOKIE_AT = 'at';

export function setTokenCookies(accessToken: string, refreshToken: string) {
  const jar = cookies();
  // access token - short lived
  jar.set(COOKIE_AT, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
  });
  // refresh token - longer lived, TTL 7-30d 由后端控制
  jar.set(COOKIE_RT, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
  });
}

export function clearTokenCookies() {
  const jar = cookies();
  jar.delete(COOKIE_AT);
  jar.delete(COOKIE_RT);
}

export function getAccessTokenFromCookie(): string | undefined {
  return cookies().get(COOKIE_AT)?.value;
}

export function getRefreshTokenFromCookie(): string | undefined {
  return cookies().get(COOKIE_RT)?.value;
}

export function apiBase(): string {
  return (
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    'http://localhost:4001'
  );
}

