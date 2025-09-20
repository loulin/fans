'use client';

import { useState, useEffect } from 'react';

import { cn } from '@/lib/utils';

interface CountdownTimerProps {
  initialSeconds: number;
  onComplete?: (() => void) | undefined;
  className?: string;
  variant?: 'default' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  autoStart?: boolean;
  formatLabel?: (_seconds: number) => string;
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
      />
    </svg>
  );
}

export default function CountdownTimer({
  initialSeconds,
  onComplete,
  className,
  variant = 'default',
  size = 'md',
  showProgress = false,
  autoStart = true,
  formatLabel = (seconds) => `重新获取 (${seconds}s)`,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(autoStart);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    setTimeLeft(initialSeconds);
    setIsActive(autoStart);
    setIsCompleted(false);
  }, [initialSeconds, autoStart]);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    if (isActive && timeLeft > 0) {
      intervalId = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            setIsActive(false);
            setIsCompleted(true);
            onComplete?.();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isActive, timeLeft, onComplete]);

  const reset = () => {
    setTimeLeft(initialSeconds);
    setIsActive(true);
    setIsCompleted(false);
  };

  const pause = () => setIsActive(false);
  const resume = () => setIsActive(true);
  const stop = () => {
    setIsActive(false);
    setTimeLeft(0);
    setIsCompleted(true);
  };

  const progressPercentage = ((initialSeconds - timeLeft) / initialSeconds) * 100;

  const baseClasses = cn(
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200',
    {
      'text-sm px-2 py-1': size === 'sm',
      'text-base px-3 py-1.5': size === 'md',
      'text-lg px-4 py-2': size === 'lg',
    },
  );

  const variantClasses = {
    default: 'text-secondary-600 bg-secondary-50 border border-secondary-200',
    warning: 'text-warning-700 bg-warning-50 border border-warning-200',
    error: 'text-error-700 bg-error-50 border border-error-200',
  };

  const getVariant = (): typeof variant => {
    if (timeLeft <= 10 && timeLeft > 5) return 'warning';
    if (timeLeft <= 5 && timeLeft > 0) return 'error';
    return variant;
  };

  return (
    <div className={cn('relative', className)}>
      <div
        className={cn(baseClasses, variantClasses[getVariant()])}
        aria-live='polite'
        aria-label={`倒计时还剩 ${timeLeft} 秒`}
      >
        <div className='flex items-center gap-2'>
          {/* 时钟图标 */}
          <div
            className={cn('flex-shrink-0', {
              'animate-pulse': isActive && timeLeft <= 10,
            })}
          >
            <ClockIcon
              className={cn('w-4 h-4', {
                'w-3 h-3': size === 'sm',
                'w-4 h-4': size === 'md',
                'w-5 h-5': size === 'lg',
              })}
            />
          </div>

          {/* 倒计时文本 */}
          <span
            className={cn('font-mono tabular-nums', {
              'animate-bounce': timeLeft <= 3 && timeLeft > 0,
            })}
          >
            {isCompleted ? '已完成' : formatLabel(timeLeft)}
          </span>
        </div>

        {/* 进度条 */}
        {showProgress && !isCompleted && (
          <div
            className='absolute bottom-0 left-0 h-1 bg-primary-500 rounded-b-lg transition-all duration-1000 ease-linear'
            style={{ width: `${progressPercentage}%` }}
          />
        )}
      </div>

      {/* 控制按钮（开发时使用） */}
      {process.env.NODE_ENV === 'development' && (
        <div className='mt-2 flex gap-1'>
          <button
            type='button'
            onClick={reset}
            className='text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200'
          >
            重置
          </button>
          {isActive ? (
            <button
              type='button'
              onClick={pause}
              className='text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200'
            >
              暂停
            </button>
          ) : (
            <button
              type='button'
              onClick={resume}
              className='text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200'
              disabled={isCompleted}
            >
              继续
            </button>
          )}
          <button
            type='button'
            onClick={stop}
            className='text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200'
          >
            停止
          </button>
        </div>
      )}
    </div>
  );
}

// 导出一些预设的倒计时组件
export function VerificationCodeTimer({ onComplete }: { onComplete?: () => void }) {
  return (
    <CountdownTimer
      initialSeconds={60}
      onComplete={onComplete}
      variant='default'
      size='sm'
      showProgress
      formatLabel={(seconds) => (seconds > 0 ? `重新发送 (${seconds}s)` : '重新发送')}
    />
  );
}

export function SessionTimeoutTimer({ onComplete }: { onComplete?: () => void }) {
  return (
    <CountdownTimer
      initialSeconds={300} // 5 minutes
      onComplete={onComplete}
      variant='warning'
      size='md'
      showProgress
      formatLabel={(seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return seconds > 0 ? `会话过期 ${mins}:${secs.toString().padStart(2, '0')}` : '会话已过期';
      }}
    />
  );
}
