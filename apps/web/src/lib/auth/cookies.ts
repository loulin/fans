import { cookies } from 'next/headers';

const isProd = process.env.NODE_ENV === 'production';

export const COOKIE_RT = 'rt';
export const COOKIE_AT = 'at';

export async function setTokenCookies(accessToken: string, refreshToken: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_AT, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
  });
  jar.set(COOKIE_RT, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
  });
}

export async function clearTokenCookies(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_AT);
  jar.delete(COOKIE_RT);
}

export async function getAccessTokenFromCookie(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(COOKIE_AT)?.value;
}

export async function getRefreshTokenFromCookie(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(COOKIE_RT)?.value;
}

export function apiBase(): string {
  return (
    process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4001'
  );
}
