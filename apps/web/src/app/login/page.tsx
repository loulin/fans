'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Suspense, useCallback, useMemo, useState,
} from 'react';
import { useForm } from 'react-hook-form';

import CountdownTimer from '@/components/CountdownTimer';
import Input, { EmailIcon } from '@/components/Input';
import LoadingButton, { LoginIcon } from '@/components/LoadingButton';
import PasswordInput from '@/components/PasswordInput';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader, type PageHeaderStatus } from '@/components/ui/PageHeader';
import {
  extractApiError,
  shouldRetryOnError,
  extractValidationErrors,
  API_ERROR_CODES,
} from '@/lib/error-mapping';
import { notifySessionRotated } from '@/lib/session-events';
import { loginSchema, type LoginFormData } from '@/lib/validation';

const MAX_LOGIN_RETRY = 3;

async function performLoginRequest(data: LoginFormData, attempt = 0): Promise<Response> {
  try {
    return await fetch('/api/session/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'password',
        identifier: data.email,
        credential: data.password,
      }),
    });
  } catch (err) {
    const isNetworkError =
      err instanceof TypeError || (err instanceof Error && err.message.includes('fetch'));
    if (!isNetworkError) {
      throw err;
    }

    if (attempt >= MAX_LOGIN_RETRY) {
      const networkError = new Error('NETWORK_RETRY_EXHAUSTED');
      networkError.name = 'NetworkError';
      throw networkError;
    }

    await new Promise<void>((resolve) => {
      setTimeout(resolve, (attempt + 1) * 1000);
    });
    return performLoginRequest(data, attempt + 1);
  }
}

function LoginPageContent() {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [showRetry, setShowRetry] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number | null>(null);
  const [positiveMessage, setPositiveMessage] = useState<string | null>(null);
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get('next') || '/dashboard';

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isValid },
    setError: setFieldError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange', // Enable real-time validation
    defaultValues: {
      email: 'creator@example.com',
      password: 'Creator123!',
    },
  });

  const onSubmit = useCallback(
    async (data: LoginFormData) => {
      setLoading(true);
      setApiError(null);
      setErrorCode(null);
      setShowRetry(false);
      setIsRateLimited(false);
      setRateLimitSeconds(null);
      setPositiveMessage(null);

      try {
        const res = await performLoginRequest(data);

        if (!res.ok) {
          const errorInfo = await extractApiError(res);
          setErrorCode(errorInfo.code);

          // Handle validation errors with field mapping
          if (errorInfo.code === 'VALIDATION_FAILED') {
            const fieldErrors = extractValidationErrors(errorInfo.details ?? undefined);
            const hasFieldErrors = Object.keys(fieldErrors).length > 0;

            if (hasFieldErrors) {
              Object.entries(fieldErrors).forEach(([field, message]) => {
                setFieldError(field as keyof LoginFormData, { message });
              });
            } else {
              setApiError(errorInfo.userMessage);
            }
            return;
          }

          if (errorInfo.code === API_ERROR_CODES.RATE_LIMITED) {
            const retryAfter = Number(errorInfo.details?.retryAfter ?? 0);
            const seconds = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;
            setIsRateLimited(true);
            setRateLimitSeconds(seconds);
            setApiError(errorInfo.userMessage);
            return;
          }

          setApiError(errorInfo.userMessage);

          // Show retry button for retryable errors
          if (shouldRetryOnError(errorInfo.code)) {
            setShowRetry(true);
          }
          return;
        }

        setPositiveMessage('登录成功，正在跳转...');
        notifySessionRotated();
        router.push(next);
      } catch (err: any) {
        setPositiveMessage(null);
        if (err instanceof Error && err.message === 'NETWORK_RETRY_EXHAUSTED') {
          setErrorCode(API_ERROR_CODES.NETWORK_ERROR);
          setApiError('网络连接异常，请检查网络后重试');
          setShowRetry(true);
          return;
        }

        const errorInfo = await extractApiError(err);
        setErrorCode(errorInfo.code);
        setApiError(errorInfo.userMessage);

        if (shouldRetryOnError(errorInfo.code)) {
          setShowRetry(true);
        }
      } finally {
        setLoading(false);
      }
    },
    [next, router, setFieldError],
  );

  const handleRetry = useCallback(async () => {
    setPositiveMessage(null);
    const formData = getValues();
    await onSubmit(formData);
  }, [getValues, onSubmit]);

  const handleRateLimitComplete = useCallback(() => {
    setIsRateLimited(false);
    setApiError(null);
    setRateLimitSeconds(null);
    setErrorCode(null);
    setPositiveMessage('可以重新尝试登录了');
  }, []);

  const statusBanner = useMemo<PageHeaderStatus | null>(() => {
    if (apiError) {
      const isRateLimitError = errorCode === API_ERROR_CODES.RATE_LIMITED;
      return {
        tone: isRateLimitError ? 'warning' : 'error',
        message: apiError,
        action: (
          <div className='flex flex-wrap items-center gap-2'>
            {isRateLimitError && rateLimitSeconds !== null && (
              <CountdownTimer
                key={rateLimitSeconds}
                initialSeconds={rateLimitSeconds}
                onComplete={handleRateLimitComplete}
                variant='warning'
                size='sm'
                formatLabel={(seconds) =>
                  (seconds > 0 ? `请等待 ${seconds} 秒后重试` : '可以重试了')
                }
              />
            )}
            {showRetry && (
              <button
                type='button'
                onClick={handleRetry}
                className='inline-flex items-center rounded-full border border-primary-200 px-3 py-1.5 text-xs font-medium text-primary-700 transition hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-60'
                disabled={loading}
              >
                {loading ? '重试中...' : '立即重试'}
              </button>
            )}
            {!isRateLimitError && (
              <button
                type='button'
                onClick={() => setApiError(null)}
                className='inline-flex items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs text-secondary-500 transition hover:text-secondary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
              >
                我已知晓
              </button>
            )}
          </div>
        ),
      };
    }

    if (positiveMessage) {
      return {
        tone: 'success',
        message: positiveMessage,
      };
    }

    return null;
  }, [
    apiError,
    errorCode,
    showRetry,
    rateLimitSeconds,
    loading,
    positiveMessage,
    handleRetry,
    handleRateLimitComplete,
  ]);

  return (
    <>
      <a
        href='#login-main'
        className='sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 rounded-md bg-primary-600 px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
      >
        跳转到主内容
      </a>

      <div
        id='login-main'
        className='mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-0'
      >
        <PageHeader
          title='欢迎回来'
          description='登录粉丝创作者服务平台，继续创作与支持的旅程。'
          backHref='/'
          backLabel='返回首页'
          actions={(
            <div className='flex items-center gap-2'>
              <Link
                href='/'
                className='inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-secondary-500 transition hover:text-secondary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
              >
                随便看看
              </Link>
              <Link
                href='/register'
                className='inline-flex items-center rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
              >
                立即注册
              </Link>
            </div>
          )}
          status={statusBanner ?? undefined}
        />

        <div className='grid gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]'>
          <Card size='lg' className='w-full'>
            <CardHeader className='space-y-3'>
              <span className='text-sm font-semibold text-primary-600'>粉丝创作者平台</span>
              <CardTitle>账号登录</CardTitle>
              <CardDescription>
                使用注册邮箱或手机号登录，切换创作者与粉丝身份一站通行。
              </CardDescription>
            </CardHeader>

            <CardContent className='space-y-6'>
              <form className='flex flex-col gap-5' onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className='space-y-4'>
                  <div className='grid gap-2'>
                    <div className='flex items-center gap-2 text-sm font-medium text-secondary-700'>
                      <div className='h-4 w-4 text-secondary-400' aria-hidden='true'>
                        <EmailIcon />
                      </div>
                      <span>邮箱</span>
                    </div>
                    <Input
                      id='email'
                      type='email'
                      placeholder='you@example.com'
                      autoComplete='email'
                      aria-label='邮箱'
                      aria-invalid={errors.email ? 'true' : 'false'}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      {...register('email')}
                    />
                    {errors.email && (
                      <p id='email-error' className='text-sm text-error-600'>
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className='grid gap-2'>
                    <div className='flex items-center justify-between text-sm font-medium text-secondary-700'>
                      <span>密码</span>
                      <Link
                        href='/forgot-password'
                        className='text-sm text-primary-600 transition hover:text-primary-700 focus:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1'
                      >
                        忘记密码？
                      </Link>
                    </div>
                    <PasswordInput
                      id='password'
                      placeholder='请输入密码'
                      autoComplete='current-password'
                      aria-label='密码'
                      aria-invalid={errors.password ? 'true' : 'false'}
                      aria-describedby={errors.password ? 'password-error' : undefined}
                      {...register('password')}
                    />
                    {errors.password && (
                      <p id='password-error' className='text-sm text-error-600'>
                        {errors.password.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className='flex items-center justify-between text-sm text-secondary-500'>
                  <div className='flex items-center gap-2'>
                    <input
                      id='remember'
                      name='remember'
                      type='checkbox'
                      className='h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500'
                      disabled
                      aria-label='记住我（即将上线）'
                    />
                    <span className='text-secondary-500'>记住我（即将上线）</span>
                  </div>
                  <Link
                    href='/support'
                    className='text-primary-600 transition hover:text-primary-700 focus:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1'
                  >
                    遇到问题？
                  </Link>
                </div>

                <LoadingButton
                  type='submit'
                  loading={loading}
                  disabled={!isValid || isRateLimited}
                  variant='primary'
                  size='lg'
                  fullWidth
                  icon={<LoginIcon />}
                  loadingText='登录中...'
                >
                  登录
                </LoadingButton>
              </form>

              <div className='space-y-3 text-sm text-secondary-500'>
                <p>
                  登录即表示您同意平台的{' '}
                  <Link
                    href='/terms'
                    className='text-primary-600 underline transition hover:text-primary-700 focus:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1'
                  >
                    服务条款
                  </Link>{' '}
                  和{' '}
                  <Link
                    href='/privacy'
                    className='text-primary-600 underline transition hover:text-primary-700 focus:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1'
                  >
                    隐私政策
                  </Link>
                  。
                </p>
                <p>
                  还没有账号？{' '}
                  <Link
                    href='/register'
                    className='font-medium text-primary-600 transition hover:text-primary-700 focus:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1'
                  >
                    创建新账户
                  </Link>
                  ，或以游客身份浏览平台。
                </p>
              </div>
            </CardContent>
          </Card>

          <div className='grid gap-6'>
            <Card variant='emphasis' size='md' className='border border-primary-100'>
              <CardHeader className='space-y-3'>
                <CardTitle>创作与支持的连接桥梁</CardTitle>
                <CardDescription>三步完成账号创建，随时发布项目或参与支持体验。</CardDescription>
              </CardHeader>
              <CardContent className='space-y-3 text-sm text-secondary-700'>
                <ul className='space-y-2'>
                  <li>• 移动端优先设计，随时掌握项目动态与收入表现。</li>
                  <li>• 统一账户即可切换创作者与粉丝身份，体验无缝。</li>
                  <li>• 支持邮箱、微信等多种登录方式（即将上线）。</li>
                </ul>
              </CardContent>
            </Card>

            <Card
              variant='borderless'
              size='md'
              className='border border-dashed border-slate-200 bg-white/70'
            >
              <CardHeader className='space-y-2'>
                <CardTitle className='text-lg'>遇到登录问题？</CardTitle>
                <CardDescription>联系我们的支持团队，获得实时帮助。</CardDescription>
              </CardHeader>
              <CardContent className='space-y-2 text-sm text-secondary-600'>
                <p>客服邮箱：support@fans-platform.com</p>
                <p>客服微信：FansSupport</p>
                <p>服务时间：周一至周日 09:00 - 22:00</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

function LoginPageFallback() {
  return (
    <div className='flex min-h-screen items-center justify-center bg-white'>
      <div className='flex items-center gap-3 text-secondary-600' aria-live='polite'>
        <LoadingSpinner size='lg' />
        <span>正在加载登录页面...</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginPageContent />
    </Suspense>
  );
}
