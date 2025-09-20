import { NextResponse } from 'next/server';

import { getAccessTokenFromCookie } from '@/lib/auth/cookies';
import { decodeJwtSub } from '@/lib/jwt';

export async function GET(): Promise<NextResponse> {
  const at = await getAccessTokenFromCookie();

  if (!at) {
    return NextResponse.json({ error: 'No access token' }, { status: 401 });
  }

  const userId = decodeJwtSub(at);

  if (!userId) {
    return NextResponse.json({ error: 'Invalid access token' }, { status: 401 });
  }

  // 返回基本用户信息
  // 未来这里可以调用后端API获取完整的用户资料
  return NextResponse.json({
    userId,
    displayName: `用户 ${userId}`, // 暂时使用默认显示名称
  });
}
