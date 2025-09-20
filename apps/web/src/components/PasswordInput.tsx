'use client';

import type { ChangeEvent, InputHTMLAttributes } from 'react';
import { useState, forwardRef, useId } from 'react';

import { cn } from '@/lib/utils';

function EyeIcon() {
  return (
    <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
      />
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
      />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21'
      />
    </svg>
  );
}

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

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  error?: string | undefined;
  label?: string;
  showStrengthIndicator?: boolean;
  onPasswordChange?: (_password: string, _strength: PasswordStrength) => void;
}

interface PasswordStrength {
  score: number; // 0-4
  level: 'weak' | 'fair' | 'good' | 'strong';
  feedback: string[];
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      error,
      label,
      showStrengthIndicator = false,
      onPasswordChange,
      onChange,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [strength, setStrength] = useState<PasswordStrength | null>(null);
    const generatedId = useId();
    const inputId = props.id ?? generatedId;

    const togglePasswordVisibility = () => {
      setShowPassword(!showPassword);
    };

    const evaluatePasswordStrength = (password: string): PasswordStrength => {
      let score = 0;
      const feedback: string[] = [];

      // Length check
      if (password.length >= 8) {
        score += 1;
      } else {
        feedback.push('至少需要8个字符');
      }

      // Uppercase check
      if (/[A-Z]/.test(password)) {
        score += 1;
      } else {
        feedback.push('需要大写字母');
      }

      // Lowercase check
      if (/[a-z]/.test(password)) {
        score += 1;
      } else {
        feedback.push('需要小写字母');
      }

      // Number check
      if (/[0-9]/.test(password)) {
        score += 1;
      } else {
        feedback.push('需要数字');
      }

      // Special character check
      if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        score += 1;
      } else {
        feedback.push('需要特殊字符');
      }

      let level: PasswordStrength['level'];
      if (score <= 1) level = 'weak';
      else if (score <= 2) level = 'fair';
      else if (score <= 3) level = 'good';
      else level = 'strong';

      return { score, level, feedback };
    };

    const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
      const password = e.target.value;

      if (showStrengthIndicator && password) {
        const passwordStrength = evaluatePasswordStrength(password);
        setStrength(passwordStrength);
        onPasswordChange?.(password, passwordStrength);
      } else {
        setStrength(null);
      }

      onChange?.(e);
    };

    const strengthColors = {
      weak: 'bg-error-500',
      fair: 'bg-warning-500',
      good: 'bg-blue-500',
      strong: 'bg-success-500',
    };

    const strengthLabels = {
      weak: '弱',
      fair: '一般',
      good: '良好',
      strong: '强',
    };

    return (
      <div className='space-y-2'>
        {label && (
          <label className='block text-sm font-medium text-secondary-700' htmlFor={inputId}>
            {label}
          </label>
        )}

        <div className='relative'>
          <input
            type={showPassword ? 'text' : 'password'}
            className={cn(
              'w-full px-3 py-2 pr-10 text-sm border rounded-lg',
              'transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
              'placeholder:text-secondary-400',
              {
                'border-error-300 focus:ring-error-500': error,
                'border-secondary-300 hover:border-secondary-400': !error,
              },
              className,
            )}
            id={inputId}
            ref={ref}
            onChange={handlePasswordChange}
            aria-describedby={error ? `${inputId}-error` : undefined}
            aria-invalid={!!error}
            {...props}
          />

          <button
            type='button'
            className={cn(
              'absolute inset-y-0 right-0 flex items-center pr-3',
              'text-secondary-400 hover:text-secondary-600',
              'focus:outline-none focus:text-secondary-600',
              'transition-colors duration-200',
            )}
            onClick={togglePasswordVisibility}
            aria-label={showPassword ? '隐藏密码' : '显示密码'}
            tabIndex={-1}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>

        {/* 错误信息 */}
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

        {/* 密码强度指示器 */}
        {showStrengthIndicator && strength && (
          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <span className='text-xs text-secondary-600'>密码强度:</span>
              <div className='flex-1 h-2 bg-secondary-200 rounded-full overflow-hidden'>
                <div
                  className={cn(
                    'h-full transition-all duration-300 ease-out',
                    strengthColors[strength.level],
                  )}
                  style={{ width: `${(strength.score / 4) * 100}%` }}
                />
              </div>
              <span
                className={cn('text-xs font-medium', {
                  'text-error-600': strength.level === 'weak',
                  'text-warning-600': strength.level === 'fair',
                  'text-blue-600': strength.level === 'good',
                  'text-success-600': strength.level === 'strong',
                })}
              >
                {strengthLabels[strength.level]}
              </span>
            </div>

            {strength.feedback.length > 0 && (
              <ul className='text-xs text-secondary-600 space-y-1'>
                {strength.feedback.map((feedback) => (
                  <li key={feedback} className='flex items-center gap-1'>
                    <span className='w-1 h-1 bg-secondary-400 rounded-full flex-shrink-0' />
                    {feedback}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
