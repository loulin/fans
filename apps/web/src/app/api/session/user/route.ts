import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { COOKIE_AT } from '../../../../lib/auth/cookies';
import { decodeJwtSub } from '../../../../lib/jwt';

export function GET(): NextResponse {
  const at = cookies().get(COOKIE_AT)?.value;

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
