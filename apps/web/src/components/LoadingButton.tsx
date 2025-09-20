'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: ReactNode;
  loadingText?: string;
}

function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-current border-t-transparent',
        sizeClasses[size],
      )}
    />
  );
}

export default function LoadingButton({
  loading = false,
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  loadingText,
  className,
  disabled,
  ...props
}: LoadingButtonProps) {
  const baseClasses = cn(
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium',
    'transition-all duration-200 ease-in-out',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-50',
    {
      'w-full': fullWidth,
    },
  );

  const variantClasses = {
    primary: cn(
      'bg-primary-600 text-white shadow-sm',
      'hover:bg-primary-700 focus:ring-primary-500',
      'active:bg-primary-800',
    ),
    secondary: cn(
      'bg-secondary-100 text-secondary-900 shadow-sm',
      'hover:bg-secondary-200 focus:ring-secondary-500',
      'active:bg-secondary-300',
    ),
    outline: cn(
      'border-2 border-primary-600 text-primary-600 bg-transparent',
      'hover:bg-primary-50 focus:ring-primary-500',
      'active:bg-primary-100',
    ),
    ghost: cn(
      'text-secondary-700 bg-transparent',
      'hover:bg-secondary-100 focus:ring-secondary-500',
      'active:bg-secondary-200',
    ),
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type='button'
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      disabled={isDisabled}
      aria-busy={loading}
      aria-live='polite'
      {...props}
    >
      {loading ? (
        <>
          <LoadingSpinner size={size} />
          <span className='animate-pulse'>{loadingText || '处理中...'}</span>
        </>
      ) : (
        <>
          {icon && <span className='flex-shrink-0'>{icon}</span>}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}

// 导出一些常用的图标组件
export function LoginIcon() {
  return (
    <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1'
      />
    </svg>
  );
}

export function RefreshIcon() {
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
