'use client';

import Link from 'next/link';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';
import type { ReactNode } from 'react';

export type PageHeaderStatusTone = 'success' | 'warning' | 'error' | 'info';

export interface PageHeaderStatus {
  tone: PageHeaderStatusTone;
  message: string;
  action?: ReactNode;
}

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  backHref?: string;
  onBack?: () => void;
  backLabel?: string;
  breadcrumbs?: ReactNode;
  actions?: ReactNode;
  status?: PageHeaderStatus | null;
  children?: ReactNode;
  className?: string;
}

const statusStyles: Record<PageHeaderStatusTone, string> = {
  success: 'border-success-200 bg-success-50 text-success-700',
  warning: 'border-warning-200 bg-warning-50 text-warning-700',
  error: 'border-error-200 bg-error-50 text-error-700',
  info: 'border-primary-200 bg-primary-50 text-primary-700',
};

const statusIcons: Record<PageHeaderStatusTone, typeof CheckCircleIcon> = {
  success: CheckCircleIcon,
  warning: ExclamationTriangleIcon,
  error: ExclamationCircleIcon,
  info: InformationCircleIcon,
};

export function PageHeader({
  title,
  description,
  backHref,
  onBack,
  backLabel = '返回',
  breadcrumbs,
  actions,
  status,
  children,
  className,
}: PageHeaderProps) {
  const hasBack = Boolean(backHref || onBack);
  const StatusIcon = status ? statusIcons[status.tone] : null;

  const backButton = hasBack ? (
    <div className='flex items-center gap-2'>
      {onBack ? (
        <button
          type='button'
          onClick={onBack}
          className='inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
          aria-label={backLabel}
        >
          <ArrowLeftIcon className='h-5 w-5' aria-hidden='true' />
        </button>
      ) : (
        <Link
          href={backHref ?? '#'}
          aria-label={backLabel}
          className='inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
        >
          <ArrowLeftIcon className='h-5 w-5' aria-hidden='true' />
        </Link>
      )}
      <span className='text-sm font-medium text-secondary-500'>{backLabel}</span>
    </div>
  ) : null;

  return (
    <header className={clsx('flex flex-col gap-4', className)}>
      {breadcrumbs && <div className='text-xs text-secondary-400'>{breadcrumbs}</div>}

      {status && StatusIcon && (
        <div
          className={clsx(
            'flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm',
            statusStyles[status.tone],
          )}
          role='status'
        >
          <StatusIcon className='h-5 w-5 flex-shrink-0' aria-hidden='true' />
          <span className='flex-1'>{status.message}</span>
          {status.action}
        </div>
      )}

      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex flex-col gap-3'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4'>
            {backButton}
            <div className='space-y-2'>
              <h1 className='text-2xl font-bold text-secondary-900 sm:text-3xl'>{title}</h1>
              {description && (
                <p className='max-w-2xl text-sm text-secondary-500 sm:text-base'>{description}</p>
              )}
            </div>
          </div>
        </div>

        {actions && (
          <div className='flex flex-wrap items-center gap-2 sm:justify-end'>{actions}</div>
        )}
      </div>

      {children}
    </header>
  );
}
