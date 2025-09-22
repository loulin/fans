'use client';

import type { InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef, useId } from 'react';

import { cn } from '@/lib/utils';

function ErrorIcon() {
  return (
    <svg className='w-3 h-3' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className='w-3 h-3' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
    </svg>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | undefined;
  success?: string | undefined;
  hint?: string | undefined;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
  variant?: 'default' | 'filled' | 'outlined';
  inputSize?: 'sm' | 'md' | 'lg';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      success,
      hint,
      leftIcon,
      rightIcon,
      leftAddon,
      rightAddon,
      variant = 'outlined',
      inputSize = 'md',
      id,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? `input-${generatedId}`;

    const baseClasses = cn(
      'w-full transition-all duration-200 ease-in-out',
      'focus:outline-none focus:ring-2 focus:ring-offset-0',
      'placeholder:text-secondary-400',
      'disabled:cursor-not-allowed disabled:opacity-50',
      {
        // Size variations
        'text-sm px-3 py-1.5': inputSize === 'sm',
        'text-base px-3 py-2': inputSize === 'md',
        'text-lg px-4 py-3': inputSize === 'lg',

        // Add padding for icons
        'pl-9': leftIcon && inputSize === 'sm',
        'pl-10': leftIcon && inputSize === 'md',
        'pl-12': leftIcon && inputSize === 'lg',
        'pr-9': rightIcon && inputSize === 'sm',
        'pr-10': rightIcon && inputSize === 'md',
        'pr-12': rightIcon && inputSize === 'lg',
      },
    );

    const variantClasses = {
      default: cn(
        'border-0 bg-secondary-50',
        'focus:bg-white focus:ring-primary-500 focus:shadow-sm',
        {
          'border border-error-300 focus:ring-error-500': error,
          'border border-success-300 focus:ring-success-500': success,
        },
      ),
      filled: cn(
        'border-0 bg-secondary-100 rounded-lg',
        'focus:bg-secondary-50 focus:ring-primary-500',
        {
          'bg-error-50 focus:ring-error-500': error,
          'bg-success-50 focus:ring-success-500': success,
        },
      ),
      outlined: cn(
        'border rounded-lg bg-white',
        'border-secondary-300 hover:border-secondary-400',
        'focus:border-transparent focus:ring-primary-500',
        {
          'border-error-300 focus:ring-error-500': error,
          'border-success-300 focus:ring-success-500': success,
        },
      ),
    };

    const iconClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    const iconPositionClasses = {
      left: {
        sm: 'absolute left-2.5 top-1/2 transform -translate-y-1/2',
        md: 'absolute left-3 top-1/2 transform -translate-y-1/2',
        lg: 'absolute left-3 top-1/2 transform -translate-y-1/2',
      },
      right: {
        sm: 'absolute right-2.5 top-1/2 transform -translate-y-1/2',
        md: 'absolute right-3 top-1/2 transform -translate-y-1/2',
        lg: 'absolute right-3 top-1/2 transform -translate-y-1/2',
      },
    };

    return (
      <div className='space-y-1'>
        {/* Label */}
        {label && (
          <label htmlFor={inputId} className='block text-sm font-medium text-secondary-700'>
            {label}
          </label>
        )}

        {/* Input Container */}
        <div className='relative flex rounded-lg shadow-sm'>
          {/* Left Addon */}
          {leftAddon && (
            <div className='inline-flex items-center px-3 rounded-l-lg border border-r-0 border-secondary-300 bg-secondary-50 text-secondary-500 text-sm'>
              {leftAddon}
            </div>
          )}

          {/* Input Wrapper */}
          <div className='relative flex-1'>
            {/* Left Icon */}
            {leftIcon && (
              <div
                className={cn(
                  iconPositionClasses.left[inputSize],
                  'text-secondary-400 pointer-events-none',
                )}
              >
                <div className={iconClasses[inputSize]}>{leftIcon}</div>
              </div>
            )}

            {/* Input */}
            <input
              type={type}
              id={inputId}
              className={cn(
                baseClasses,
                variantClasses[variant],
                {
                  'rounded-l-none': leftAddon,
                  'rounded-r-none': rightAddon,
                  'rounded-lg': !leftAddon && !rightAddon,
                },
                className,
              )}
              ref={ref}
              aria-invalid={!!error}
              aria-describedby={cn(
                error && `${inputId}-error`,
                success && `${inputId}-success`,
                hint && `${inputId}-hint`,
              )}
              {...props}
            />

            {/* Right Icon */}
            {rightIcon && (
              <div
                className={cn(
                  iconPositionClasses.right[inputSize],
                  'text-secondary-400 pointer-events-none',
                )}
              >
                <div className={iconClasses[inputSize]}>{rightIcon}</div>
              </div>
            )}
          </div>

          {/* Right Addon */}
          {rightAddon && (
            <div className='inline-flex items-center px-3 rounded-r-lg border border-l-0 border-secondary-300 bg-secondary-50 text-secondary-500 text-sm'>
              {rightAddon}
            </div>
          )}
        </div>

        {/* Helper Text */}
        <div className='space-y-1'>
          {error && (
            <p
              id={`${inputId}-error`}
              className='text-sm text-error-600 flex items-start gap-1 animate-slide-in'
              role='alert'
            >
              <span className='flex-shrink-0 mt-0.5'>
                <ErrorIcon />
              </span>
              {error}
            </p>
          )}

          {success && !error && (
            <p
              id={`${inputId}-success`}
              className='text-sm text-success-600 flex items-start gap-1 animate-slide-in'
            >
              <span className='flex-shrink-0 mt-0.5'>
                <CheckIcon />
              </span>
              {success}
            </p>
          )}

          {hint && !error && !success && (
            <p id={`${inputId}-hint`} className='text-sm text-secondary-500'>
              {hint}
            </p>
          )}
        </div>
      </div>
    );
  },
);

Input.displayName = 'Input';

// 常用图标导出
export function EmailIcon() {
  return (
    <svg className='w-full h-full' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207'
      />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg className='w-full h-full' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
      />
    </svg>
  );
}

export function UserIcon() {
  return (
    <svg className='w-full h-full' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
      />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg className='w-full h-full' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
      />
    </svg>
  );
}

export default Input;
