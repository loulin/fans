import { NextRequest, NextResponse } from 'next/server';

import { authControllerRegister } from '@/lib/api-client';
import { isApiClientError, parseApiErrorBody } from '@/lib/api/error-helpers';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const rawBody = (await req.json()) as Record<string, unknown>;

    const email = typeof rawBody.email === 'string' ? rawBody.email.trim().toLowerCase() : '';
    const password = typeof rawBody.password === 'string' ? rawBody.password : '';
    const role = typeof rawBody.role === 'string' ? rawBody.role : '';
    const displayName =
      typeof rawBody.displayName === 'string' ? rawBody.displayName.trim() : undefined;

    if (!email || !password || !role) {
      return NextResponse.json(
        { code: 'VALIDATION_FAILED', message: '缺少必填字段' },
        { status: 400 },
      );
    }

    const result = await authControllerRegister({
      body: {
        provider: 'password',
        identifier: email,
        credential: password,
        profile: displayName ? { displayName } : undefined,
        role: role as 'fan' | 'creator',
      },
    });

    if (result.data) {
      return NextResponse.json(result.data, { status: 201 });
    }

    return NextResponse.json(
      { code: 'UNEXPECTED_RESPONSE', message: '注册结果格式异常' },
      { status: 500 },
    );
  } catch (error: unknown) {
    if (isApiClientError(error)) {
      const apiError = parseApiErrorBody(error.body);
      return NextResponse.json(
        {
          code: apiError?.code ?? 'REGISTER_FAILED',
          message: apiError?.message ?? '注册失败',
          details: apiError?.details ?? null,
        },
        { status: typeof error.status === 'number' ? error.status : 500 },
      );
    }

    const message = error instanceof Error ? error.message : '注册时发生未知错误';
    return NextResponse.json({ code: 'REGISTER_FAILED', message }, { status: 500 });
  }
}
