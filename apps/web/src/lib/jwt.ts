interface JwtPayload {
  sub?: number | string;
  [key: string]: unknown;
}

export function decodeJwtSub(token?: string): number | null {
  if (!token) return null;
  try {
    const [, payload] = token.split('.');
    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString('utf8')) as unknown;
    if (typeof decoded !== 'object' || decoded === null) {
      return null;
    }
    const { sub } = decoded as JwtPayload;
    if (typeof sub === 'number') {
      return sub;
    }
    if (typeof sub === 'string') {
      const parsed = Number.parseInt(sub, 10);
      return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
  } catch {
    return null;
  }
}
