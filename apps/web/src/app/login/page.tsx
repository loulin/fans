'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';

import CountdownTimer from '../../components/CountdownTimer';
import ErrorMessage from '../../components/ErrorMessage';
import Input, { EmailIcon } from '../../components/Input';
import LoadingButton, { LoginIcon } from '../../components/LoadingButton';
import PasswordInput from '../../components/PasswordInput';
import {
  extractApiError,
  shouldRetryOnError,
  extractValidationErrors,
  API_ERROR_CODES,
} from '../../lib/error-mapping';
import { loginSchema, type LoginFormData } from '../../lib/validation';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

function LoginPageContent() {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [showRetry, setShowRetry] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number | null>(null);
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

  const delay = (ms: number) =>
    new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });

  const performLoginRequest = async (data: LoginFormData, attempt = 0): Promise<Response> => {
    const maxRetries = 3; // 自动重试次数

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

      if (attempt >= maxRetries) {
        const networkError = new Error('NETWORK_RETRY_EXHAUSTED');
        networkError.name = 'NetworkError';
        throw networkError;
      }

      await delay((attempt + 1) * 1000);
      return performLoginRequest(data, attempt + 1);
    }
  };

  async function onSubmit(data: LoginFormData) {
    setLoading(true);
    setApiError(null);
    setErrorCode(null);
    setShowRetry(false);
    setIsRateLimited(false);
    setRateLimitSeconds(null);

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

      // Reset retry count on successful login
      setRetryCount(0);
      router.push(next);
    } catch (err: any) {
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
  }

  const handleRetry = async () => {
    setRetryCount((prev) => prev + 1);
    const formData = getValues();
    await onSubmit(formData);
  };

  const handleRateLimitComplete = () => {
    setIsRateLimited(false);
    setApiError(null);
    setRateLimitSeconds(null);
    setErrorCode(null);
  };

  return (
    <>
      {/* Skip to main content link for screen readers */}
      <a
        href='#main-content'
        className='sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-600 text-white px-4 py-2 rounded-md z-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
      >
        跳转到主内容
      </a>

      <main
        id='main-content'
        className='min-h-screen login-container flex items-center justify-center px-4 sm:px-6 lg:px-8'
        role='main'
        aria-label='登录页面'
      >
        <div className='max-w-md w-full space-y-8 animate-fade-in'>
          {/* Header */}
          <header className='text-center'>
            <div
              className='mx-auto h-14 w-14 flex items-center justify-center rounded-full bg-primary-100 text-primary-600 breathing'
              aria-hidden='true'
            >
              <LoginIcon />
            </div>
            <h1 className='mt-6 text-3xl font-bold text-secondary-900 text-balance'>欢迎回来</h1>
            <p className='mt-2 text-sm text-secondary-600'>使用邮箱和密码登录您的账户</p>
          </header>

          {/* Login Form */}
          <div className='login-card p-6 sm:p-8 space-y-6'>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className='space-y-6'
              aria-label='用户登录表单'
              noValidate
            >
              {/* Email Input */}
              <Input
                {...register('email')}
                type='email'
                label='邮箱地址'
                placeholder='输入您的邮箱'
                leftIcon={<EmailIcon />}
                error={errors.email?.message}
                inputSize='lg'
                variant='outlined'
                autoComplete='email'
                aria-describedby='email-description'
              />

              {/* Password Input */}
              <PasswordInput
                {...register('password')}
                label='密码'
                placeholder='输入您的密码'
                error={errors.password?.message}
                id='password'
                autoComplete='current-password'
              />

              {/* Rate Limit Timer */}
              {isRateLimited && rateLimitSeconds !== null && (
                <div className='flex justify-center'>
                  <CountdownTimer
                    key={rateLimitSeconds}
                    initialSeconds={rateLimitSeconds}
                    onComplete={handleRateLimitComplete}
                    variant='warning'
                    size='sm'
                    formatLabel={(seconds) => {
                      if (seconds > 0) {
                        return `请等待 ${seconds} 秒后重试`;
                      }
                      return '可以重试了';
                    }}
                  />
                </div>
              )}

              {/* Error Messages */}
              {apiError && (
                <div id='login-error'>
                  <ErrorMessage
                    error={apiError}
                    variant={errorCode === API_ERROR_CODES.RATE_LIMITED ? 'warning' : 'error'}
                    dismissible={!isRateLimited}
                    onDismiss={() => setApiError(null)}
                    retryButton={
                      showRetry
                        ? {
                            label: `重试${retryCount > 0 ? ` (${retryCount})` : ''}`,
                            onRetry: handleRetry,
                            loading,
                          }
                        : undefined
                    }
                  />
                </div>
              )}

              {/* Submit Button */}
              <LoadingButton
                type='submit'
                loading={loading}
                disabled={!isValid || isRateLimited}
                variant='primary'
                size='lg'
                fullWidth
                icon={<LoginIcon />}
                loadingText='登录中...'
                className='mt-6 button-shine'
                aria-describedby={apiError ? 'login-error' : undefined}
              >
                登录
              </LoadingButton>
            </form>

            {/* Additional Links */}
            <div className='space-y-4'>
              <div className='relative'>
                <div className='absolute inset-0 flex items-center'>
                  <div className='w-full border-t border-secondary-200' />
                </div>
                <div className='relative flex justify-center text-sm'>
                  <span className='px-2 bg-white text-secondary-500'>或</span>
                </div>
              </div>

              <div className='flex items-center justify-between text-sm'>
                <a
                  href='/register'
                  className='text-primary-600 hover:text-primary-700 focus:text-primary-700 font-medium transition-colors duration-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
                  aria-label='前往注册页面创建新账户'
                >
                  创建新账户
                </a>
                <a
                  href='/forgot-password'
                  className='text-secondary-600 hover:text-secondary-700 focus:text-secondary-700 transition-colors duration-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-secondary-500 focus:ring-offset-2'
                  aria-label='前往忘记密码页面重置密码'
                >
                  忘记密码？
                </a>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className='text-center text-xs text-secondary-500'>
            <p>
              登录即表示您同意我们的{' '}
              <a
                href='/terms'
                className='text-primary-600 hover:text-primary-700 focus:text-primary-700 underline rounded-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1'
                aria-label='查看服务条款'
              >
                服务条款
              </a>{' '}
              和{' '}
              <a
                href='/privacy'
                className='text-primary-600 hover:text-primary-700 focus:text-primary-700 underline rounded-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1'
                aria-label='查看隐私政策'
              >
                隐私政策
              </a>
            </p>
          </footer>
        </div>
      </main>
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
