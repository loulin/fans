'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';

export type CardVariant = 'default' | 'emphasis' | 'borderless';
export type CardSize = 'sm' | 'md' | 'lg';

type EmptyState = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  size?: CardSize;
  loading?: boolean;
  emptyState?: EmptyState;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    'border-slate-200 bg-white shadow-soft transition-shadow hover:shadow-medium focus-within:shadow-medium',
  emphasis: 'border-transparent bg-[#FFF5EF] shadow-soft hover:shadow-medium',
  borderless: 'border-transparent bg-white shadow-none hover:shadow-soft',
};

const sizeStyles: Record<CardSize, string> = {
  sm: 'p-4 sm:p-5',
  md: 'p-6 sm:p-8',
  lg: 'p-8 sm:p-10',
};

const loadingSkeleton = (
  <div className='space-y-3'>
    <div className='h-3 w-2/5 rounded-full bg-slate-200/70' />
    <div className='h-5 w-3/5 rounded-full bg-slate-200/80' />
    <div className='h-4 w-4/5 rounded-full bg-slate-100' />
    <div className='h-4 w-3/4 rounded-full bg-slate-100' />
    <div className='h-4 w-1/2 rounded-full bg-slate-100' />
  </div>
);

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default', size = 'md', loading = false, emptyState, className, children, ...rest
    },
    ref,
  ) => {
    const shouldRenderEmpty =
      !loading && emptyState && (!children || (Array.isArray(children) && children.length === 0));

    return (
      <div
        ref={ref}
        className={clsx(
          'relative flex flex-col gap-4 rounded-2xl border focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
          variantStyles[variant],
          sizeStyles[size],
          className,
          loading && 'animate-pulse cursor-progress',
        )}
        {...rest}
      >
        {loading && <div aria-hidden='true'>{loadingSkeleton}</div>}

        {!loading && shouldRenderEmpty && emptyState && (
          <div className='flex flex-1 flex-col items-center justify-center gap-3 text-center text-sm text-secondary-500'>
            <div className='text-base font-semibold text-secondary-700'>{emptyState.title}</div>
            {emptyState.description && (
              <div className='max-w-sm text-secondary-500'>{emptyState.description}</div>
            )}
            {emptyState.action}
          </div>
        )}

        {!loading && !shouldRenderEmpty && children}
      </div>
    );
  },
);

Card.displayName = 'Card';

interface SectionProps {
  children: ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: SectionProps) {
  return <div className={clsx('flex flex-col gap-2 text-left', className)}>{children}</div>;
}

export function CardTitle({ children, className }: SectionProps) {
  return (
    <h2 className={clsx('text-xl font-semibold text-secondary-900', className)}>{children}</h2>
  );
}

export function CardDescription({ children, className }: SectionProps) {
  return <p className={clsx('text-sm text-secondary-500', className)}>{children}</p>;
}

export function CardActions({ children, className }: SectionProps) {
  return (
    <div className={clsx('flex flex-wrap items-center gap-2 sm:justify-end', className)}>
      {children}
    </div>
  );
}

export function CardContent({ children, className }: SectionProps) {
  return (
    <div className={clsx('flex flex-col gap-4 text-secondary-700', className)}>{children}</div>
  );
}

export function CardFooter({ children, className }: SectionProps) {
  return (
    <div className={clsx('border-t border-slate-100 pt-4 text-sm', className)}>{children}</div>
  );
}

export function CardDivider({ className }: { className?: string }) {
  return <hr className={clsx('border-slate-100', className)} />;
}
