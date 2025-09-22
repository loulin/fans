import { NextRequest, NextResponse } from 'next/server';

import { apiBase, getAccessTokenFromCookie } from '@/lib/auth/cookies';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const accessToken = await getAccessTokenFromCookie();
    if (!accessToken) {
      return NextResponse.json(
        { code: 'UNAUTHORIZED', message: '用户未登录或会话已过期' },
        { status: 401 },
      );
    }

    const payload = (await req.json()) as Record<string, unknown>;
    const displayName = typeof payload.displayName === 'string' ? payload.displayName.trim() : '';
    const domain = typeof payload.domain === 'string' ? payload.domain.trim() : '';
    const portfolioLinks = Array.isArray(payload.portfolioLinks)
      ? payload.portfolioLinks.filter(
          (link): link is string => typeof link === 'string' && link.trim().length > 0,
        )
      : [];
    const bio = typeof payload.bio === 'string' ? payload.bio.trim() : undefined;

    if (!displayName || !domain || portfolioLinks.length === 0) {
      return NextResponse.json(
        { code: 'VALIDATION_FAILED', message: '请填写完整的创作者申请信息' },
        { status: 400 },
      );
    }

    const response = await fetch(`${apiBase()}/api/v1/roles/upgrade`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        displayName,
        domain,
        portfolioLinks,
        bio,
      }),
    });

    const data = await response.json().catch(() => null);

    const rotated = response.headers.get('x-session-rotated');

    if (!response.ok) {
      const code =
        typeof data === 'object' && data && 'code' in data
          ? (data as { code: string }).code
          : 'UPGRADE_FAILED';
      const message =
        typeof data === 'object' && data && 'message' in data
          ? String((data as { message: unknown }).message)
          : '升级申请失败';
      const nextResponse = NextResponse.json(
        {
          code,
          message,
          details: typeof data === 'object' ? data : null,
        },
        { status: response.status },
      );
      if (rotated) {
        nextResponse.headers.set('x-session-rotated', rotated);
      }
      return nextResponse;
    }

    const nextResponse = NextResponse.json(data, { status: response.status });
    if (rotated) {
      nextResponse.headers.set('x-session-rotated', rotated);
    }
    return nextResponse;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '提交创作者申请失败';
    return NextResponse.json({ code: 'UPGRADE_FAILED', message }, { status: 500 });
  }
}
