'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

type IconSize = 'sm' | 'md' | 'lg';

const iconSizeMap: Record<IconSize, string> = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

function ErrorIcon({ size = 'md' }: { size?: IconSize }) {
  return (
    <svg className={iconSizeMap[size]} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
      />
    </svg>
  );
}

function WarningIcon({ size = 'md' }: { size?: IconSize }) {
  return (
    <svg className={iconSizeMap[size]} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z'
      />
    </svg>
  );
}

function InfoIcon({ size = 'md' }: { size?: IconSize }) {
  return (
    <svg className={iconSizeMap[size]} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
      />
    </svg>
  );
}

function CloseIcon({ size = 'md' }: { size?: IconSize }) {
  const sizeClass = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size];
  return (
    <svg className={sizeClass} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
    </svg>
  );
}

function RetryIcon() {
  return (
    <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
      />
    </svg>
  );
}

interface ErrorMessageProps {
  error?: string | string[] | null | undefined;
  variant?: 'error' | 'warning' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showIcon?: boolean;
  dismissible?: boolean;
  onDismiss?: () => void;
  retryButton?:
    | {
        label?: string;
        onRetry: () => void;
        loading?: boolean;
      }
    | undefined;
  details?: string;
  children?: ReactNode;
}

const iconComponentMap = {
  error: ErrorIcon,
  warning: WarningIcon,
  info: InfoIcon,
} as const;

export default function ErrorMessage({
  error,
  variant = 'error',
  size = 'md',
  className,
  showIcon = true,
  dismissible = false,
  onDismiss,
  retryButton,
  details,
  children,
}: ErrorMessageProps) {
  const [isVisible, setIsVisible] = useState(true);

  if (!error && !children) return null;
  if (!isVisible) return null;

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  const errorMessages: string[] = [];
  if (Array.isArray(error)) {
    errorMessages.push(...error);
  } else if (typeof error === 'string' && error) {
    errorMessages.push(error);
  }

  const baseClasses = cn(
    'rounded-lg border p-4 animate-slide-in',
    'transition-all duration-300 ease-in-out',
    {
      'text-sm': size === 'sm',
      'text-base': size === 'md',
      'text-lg': size === 'lg',
    },
  );

  const variantClasses = {
    error: 'bg-error-50 border-error-200 text-error-800',
    warning: 'bg-warning-50 border-warning-200 text-warning-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  const iconClasses = {
    error: 'text-error-500',
    warning: 'text-warning-500',
    info: 'text-blue-500',
  };

  const IconComponent = iconComponentMap[variant];

  return (
    <div
      className={cn(baseClasses, variantClasses[variant], className)}
      role='alert'
      aria-live='polite'
      aria-atomic='true'
    >
      <div className='flex items-start gap-3'>
        {/* 图标 */}
        {showIcon && (
          <div className={cn('flex-shrink-0 mt-0.5', iconClasses[variant])}>
            <IconComponent size={size} />
          </div>
        )}

        {/* 内容区域 */}
        <div className='flex-1 min-w-0'>
          {/* 错误消息 */}
          {errorMessages.length > 0 && (
            <div className='space-y-1'>
              {errorMessages.map((message) => (
                <p key={message} className='font-medium'>
                  {message}
                </p>
              ))}
            </div>
          )}

          {/* 自定义内容 */}
          {children && <div className={cn({ 'mt-2': errorMessages.length > 0 })}>{children}</div>}

          {/* 详细信息 */}
          {details && (
            <details className='mt-2'>
              <summary className='cursor-pointer text-sm opacity-75 hover:opacity-100'>
                查看详情
              </summary>
              <div className='mt-2 text-sm opacity-75 font-mono text-xs bg-black/5 p-2 rounded border'>
                {details}
              </div>
            </details>
          )}

          {/* 重试按钮 */}
          {retryButton && (
            <div className='mt-3'>
              <button
                type='button'
                onClick={retryButton.onRetry}
                disabled={retryButton.loading}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md',
                  'transition-colors duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-offset-2',
                  {
                    'bg-error-600 text-white hover:bg-error-700 focus:ring-error-500':
                      variant === 'error',
                    'bg-warning-600 text-white hover:bg-warning-700 focus:ring-warning-500':
                      variant === 'warning',
                    'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500':
                      variant === 'info',
                    'opacity-50 cursor-not-allowed': retryButton.loading,
                  },
                )}
              >
                {retryButton.loading ? (
                  <>
                    <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                    重试中...
                  </>
                ) : (
                  <>
                    <RetryIcon />
                    {retryButton.label || '重试'}
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* 关闭按钮 */}
        {dismissible && (
          <button
            type='button'
            onClick={handleDismiss}
            className={cn(
              'flex-shrink-0 p-1 rounded-md transition-colors duration-200',
              'hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-offset-2',
              iconClasses[variant],
            )}
            aria-label='关闭错误消息'
          >
            <CloseIcon size={size} />
          </button>
        )}
      </div>
    </div>
  );
}

// 预设的错误消息组件
export function NetworkError({ onRetry }: { onRetry?: (() => void) | undefined }) {
  return (
    <ErrorMessage
      error='网络连接错误，请检查您的网络连接'
      variant='error'
      showIcon
      retryButton={onRetry ? { onRetry, label: '重新连接' } : undefined}
    />
  );
}

export function ValidationError({ errors }: { errors: string[] }) {
  return <ErrorMessage error={errors} variant='warning' showIcon dismissible />;
}

export function AuthError({ onRetry }: { onRetry?: (() => void) | undefined }) {
  return (
    <ErrorMessage
      error='身份验证失败，请重新登录'
      variant='error'
      showIcon
      retryButton={onRetry ? { onRetry, label: '重新登录' } : undefined}
    />
  );
}
