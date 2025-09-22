'use client';

import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';

import {
  Card, CardActions, CardContent, CardDescription, CardHeader, CardTitle,
} from './Card';

export type DataListStatus = 'draft' | 'live' | 'success' | 'failed';
export type DataListCTA = 'view' | 'promote' | 'manage' | 'support';
export type DataListSortKey = 'status' | 'progress' | 'timeRemaining';
export type DataListViewMode = 'table' | 'card';

export interface DataListItem {
  id: string;
  title: string;
  owner: string;
  status: DataListStatus;
  progress: number;
  price: number;
  target: number;
  timeRemainingHours: number;
  timeRemainingLabel?: string;
  cta: DataListCTA;
}

interface DataListProps {
  items: DataListItem[];
  loading?: boolean;
  viewMode?: DataListViewMode;
  defaultViewMode?: DataListViewMode;
  onViewModeChange?: (mode: DataListViewMode) => void;
  page?: number;
  pageSize?: number;
  totalItems?: number;
  onPaginationChange?: (page: number, pageSize: number) => void;
  sortKey?: DataListSortKey;
  sortDirection?: 'asc' | 'desc';
  onSortChange?: (key: DataListSortKey) => void;
  persona?: 'creator' | 'fan';
  emptyMessageOverride?: {
    title: string;
    description?: string;
  };
  onAction?: (item: DataListItem) => void;
}

const CTA_LABELS: Record<DataListCTA, string> = {
  view: '查看详情',
  promote: '推广项目',
  manage: '管理项目',
  support: '立即支持',
};

const STATUS_LABELS: Record<DataListStatus, string> = {
  draft: '草稿中',
  live: '预售中',
  success: '已达成',
  failed: '未达标',
};

const STATUS_ORDER: Record<DataListStatus, number> = {
  live: 0,
  draft: 1,
  success: 2,
  failed: 3,
};

const STATUS_STYLES: Record<DataListStatus, string> = {
  draft: 'bg-secondary-100 text-secondary-700 border border-secondary-200',
  live: 'bg-primary-100 text-primary-700 border border-primary-200',
  success: 'bg-success-100 text-success-700 border border-success-200',
  failed: 'bg-error-100 text-error-700 border border-error-200',
};

const SORT_OPTIONS: { key: DataListSortKey; label: string }[] = [
  { key: 'status', label: '按状态' },
  { key: 'timeRemaining', label: '按截止时间' },
];

const VIEW_OPTIONS: { key: DataListViewMode; label: string }[] = [
  { key: 'table', label: '表格模式' },
  { key: 'card', label: '卡片模式' },
];

function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`;
}

function formatProgress(progress: number): string {
  return `${Math.round(progress)}%`;
}

function formatTimeRemaining(hours: number, fallback?: string): string {
  if (Number.isNaN(hours) || hours < 0) {
    return fallback ?? '已结束';
  }
  if (hours < 1) {
    return '不足 1 小时';
  }
  if (hours < 24) {
    return `${Math.round(hours)} 小时`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = Math.round(hours % 24);
  if (remainingHours === 0) {
    return `${days} 天`;
  }
  return `${days} 天 ${remainingHours} 小时`;
}

function getEmptyCopy(
  persona?: 'creator' | 'fan',
  override?: { title: string; description?: string },
) {
  if (override) {
    return override;
  }
  if (persona === 'creator') {
    return {
      title: '暂无项目，去创建第一个吧',
      description: '使用“发布新项目”操作快速开启你的首个预售。',
    };
  }
  return {
    title: '还没有支持的项目，去发现页看看',
    description: '浏览发现页，挑选感兴趣的创作者开启支持之旅。',
  };
}

function clampPage(page: number, pageCount: number): number {
  if (page < 1) return 1;
  if (page > pageCount) return pageCount;
  return page;
}

const SKELETON_PLACEHOLDERS = ['alpha', 'beta', 'gamma'];

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    /* istanbul ignore next */
    if (typeof window === 'undefined') {
      return false;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    /* istanbul ignore next */
    if (typeof window === 'undefined') {
      return undefined;
    }

    const mediaList = window.matchMedia(query);
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches);

    // Ensure hydration consistency
    setMatches(mediaList.matches);

    mediaList.addEventListener('change', listener);
    return () => mediaList.removeEventListener('change', listener);
  }, [query]);

  return matches;
}

function DataListSkeleton() {
  return (
    <div className='space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'>
      {SKELETON_PLACEHOLDERS.map((token) => (
        <div
          key={token}
          className='flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 animate-pulse'
        >
          <div className='h-4 w-2/3 rounded-full bg-slate-200/80' />
          <div className='h-3 w-1/2 rounded-full bg-slate-200/70' />
          <div className='h-2 w-full rounded-full bg-slate-100' />
        </div>
      ))}
    </div>
  );
}

function DataListPagination({
  currentPage,
  pageSize,
  totalItems,
  pageCount,
  onChange,
}: {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className='flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-secondary-600 shadow-sm sm:flex-row sm:items-center sm:justify-between'>
      <div>
        显示第 {start}-{end} 条，共 {totalItems.toLocaleString()} 条数据
      </div>
      <div className='flex items-center gap-2'>
        <button
          type='button'
          onClick={() => onChange(currentPage - 1)}
          disabled={currentPage === 1}
          className='inline-flex items-center justify-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-secondary-500 transition hover:text-secondary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50'
        >
          上一页
        </button>
        <span className='text-xs text-secondary-400'>
          第 {currentPage} / {pageCount} 页
        </span>
        <button
          type='button'
          onClick={() => onChange(currentPage + 1)}
          disabled={currentPage === pageCount}
          className='inline-flex items-center justify-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-secondary-500 transition hover:text-secondary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50'
        >
          下一页
        </button>
      </div>
    </div>
  );
}

export function DataList({
  items,
  loading = false,
  viewMode,
  defaultViewMode = 'table',
  onViewModeChange,
  page,
  pageSize = 10,
  totalItems,
  onPaginationChange,
  sortKey,
  sortDirection,
  onSortChange,
  persona,
  emptyMessageOverride,
  onAction,
}: DataListProps) {
  const [internalViewMode, setInternalViewMode] = useState<DataListViewMode>(defaultViewMode);
  const [internalPage, setInternalPage] = useState(page ?? 1);
  const [internalSortKey, setInternalSortKey] = useState<DataListSortKey>('status');
  const [internalSortDirection, setInternalSortDirection] = useState<'asc' | 'desc'>(
    sortDirection ?? 'asc',
  );

  const effectiveViewMode = viewMode ?? internalViewMode;
  const effectiveSortKey = sortKey ?? internalSortKey;
  const effectiveSortDirection = sortDirection ?? internalSortDirection;
  const derivedTotalItems = totalItems ?? items.length;

  useEffect(() => {
    if (typeof page === 'number') {
      setInternalPage(page);
    }
  }, [page]);

  useEffect(() => {
    if (viewMode) {
      setInternalViewMode(viewMode);
    }
  }, [viewMode]);

  useEffect(() => {
    if (sortKey) {
      setInternalSortKey(sortKey);
    }
    if (sortDirection) {
      setInternalSortDirection(sortDirection);
    }
  }, [sortKey, sortDirection]);

  const sortedItems = useMemo(() => {
    const next = [...items];
    if (effectiveSortKey === 'status') {
      next.sort((a, b) => {
        const statusDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
        if (statusDiff !== 0) {
          return statusDiff;
        }
        return b.progress - a.progress;
      });
      return next;
    }

    if (effectiveSortKey === 'progress') {
      const multiplier = effectiveSortDirection === 'asc' ? 1 : -1;
      next.sort((a, b) => (a.progress - b.progress) * multiplier);
      return next;
    }

    // timeRemaining sort
    const multiplier = effectiveSortDirection === 'asc' ? 1 : -1;
    next.sort((a, b) => {
      const timeDiff = (a.timeRemainingHours - b.timeRemainingHours) * multiplier;
      if (timeDiff !== 0) {
        return timeDiff;
      }
      return b.progress - a.progress;
    });
    return next;
  }, [items, effectiveSortKey, effectiveSortDirection]);

  const pageCount = Math.max(1, Math.ceil(derivedTotalItems / pageSize));
  const currentPage = clampPage(page ?? internalPage, pageCount);
  const offset = (currentPage - 1) * pageSize;
  const paginatedItems = sortedItems.slice(offset, offset + pageSize);

  const handleViewModeChange = (mode: DataListViewMode) => {
    if (!viewMode) {
      setInternalViewMode(mode);
    }
    onViewModeChange?.(mode);
  };

  const handleSortChange = (key: DataListSortKey) => {
    if (!sortKey) {
      setInternalSortKey(key);
      if (key === 'status') {
        setInternalSortDirection('asc');
      } else if (key === effectiveSortKey) {
        setInternalSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setInternalSortDirection('asc');
      }
    }
    onSortChange?.(key);
  };

  const handlePageChange = (nextPage: number) => {
    const safePage = clampPage(nextPage, pageCount);
    if (!page) {
      setInternalPage(safePage);
    }
    onPaginationChange?.(safePage, pageSize);
  };

  const emptyCopy = getEmptyCopy(persona, emptyMessageOverride);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const showTableView = isDesktop && effectiveViewMode === 'table';
  const showCardView = !isDesktop || effectiveViewMode === 'card';

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
        <div className='flex items-center gap-2'>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.key}
              type='button'
              onClick={() => handleSortChange(option.key)}
              className={clsx(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
                effectiveSortKey === option.key
                  ? 'border-primary-200 bg-primary-50 text-primary-700'
                  : 'border-slate-200 bg-white text-secondary-500 hover:text-secondary-700',
              )}
            >
              {option.label}
              {effectiveSortKey === option.key && effectiveSortKey !== 'status' && (
                <span>{effectiveSortDirection === 'asc' ? '↑' : '↓'}</span>
              )}
            </button>
          ))}
        </div>

        <div className='flex items-center gap-2'>
          {VIEW_OPTIONS.map((option) => (
            <button
              key={option.key}
              type='button'
              onClick={() => handleViewModeChange(option.key)}
              className={clsx(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
                effectiveViewMode === option.key
                  ? 'border-primary-200 bg-primary-50 text-primary-700'
                  : 'border-slate-200 bg-white text-secondary-500 hover:text-secondary-700',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <DataListSkeleton />}

      {!loading && paginatedItems.length === 0 && (
        <Card
          emptyState={{ title: emptyCopy.title, description: emptyCopy.description }}
          size='md'
        />
      )}

      {!loading && paginatedItems.length > 0 && (
        <>
          {showTableView && (
            <div className='hidden md:block' data-testid='datalist-table-wrapper'>
              <table
                className='hidden min-w-full divide-y divide-slate-200 overflow-hidden rounded-2xl bg-white text-sm shadow-sm md:table'
                data-testid='datalist-table'
              >
                <caption className='sr-only'>项目列表表格视图</caption>
                <thead className='bg-slate-50 text-left text-xs uppercase tracking-wide text-secondary-500'>
                  <tr>
                    <th scope='col' className='px-6 py-3'>
                      项目
                    </th>
                    <th scope='col' className='px-6 py-3'>
                      创作者
                    </th>
                    <th scope='col' className='px-6 py-3'>
                      状态
                    </th>
                    <th scope='col' className='px-6 py-3'>
                      达成率
                    </th>
                    <th scope='col' className='px-6 py-3 text-right'>
                      单价
                    </th>
                    <th scope='col' className='px-6 py-3 text-right'>
                      目标件数
                    </th>
                    <th scope='col' className='px-6 py-3 text-right'>
                      剩余时间
                    </th>
                    <th scope='col' className='px-6 py-3 text-right'>
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100 bg-white text-secondary-700'>
                  {paginatedItems.map((item) => (
                    <tr key={item.id} className='hover:bg-slate-50'>
                      <td className='px-6 py-4 font-medium text-secondary-900'>{item.title}</td>
                      <td className='px-6 py-4'>{item.owner}</td>
                      <td className='px-6 py-4'>
                        <span
                          className={clsx(
                            'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
                            STATUS_STYLES[item.status],
                          )}
                        >
                          {STATUS_LABELS[item.status]}
                        </span>
                      </td>
                      <td className='px-6 py-4'>
                        <div className='flex flex-col gap-2'>
                          <div className='flex items-center justify-between text-xs text-secondary-400'>
                            <span>{formatProgress(item.progress)}</span>
                            <span>{item.progress >= 100 ? '已满' : '进行中'}</span>
                          </div>
                          <div className='h-2 w-full rounded-full bg-slate-100'>
                            <div
                              className='h-2 rounded-full bg-primary-500 transition-all'
                              style={{ width: `${Math.min(100, Math.max(0, item.progress))}%` }}
                              role='progressbar'
                              aria-label='达成率进度条'
                              aria-valuenow={Math.round(item.progress)}
                              aria-valuemin={0}
                              aria-valuemax={100}
                            />
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4 text-right font-medium'>
                        {formatPrice(item.price)}
                      </td>
                      <td className='px-6 py-4 text-right'>{item.target.toLocaleString()}</td>
                      <td className='px-6 py-4 text-right'>
                        {item.timeRemainingLabel ?? formatTimeRemaining(item.timeRemainingHours)}
                      </td>
                      <td className='px-6 py-4 text-right'>
                        <button
                          type='button'
                          onClick={() => onAction?.(item)}
                          className='inline-flex items-center justify-center rounded-full border border-primary-200 px-3 py-1.5 text-xs font-medium text-primary-700 transition hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
                        >
                          {CTA_LABELS[item.cta]}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {showCardView && (
            <div
              className={clsx(
                'space-y-4',
                effectiveViewMode === 'card'
                  ? 'md:grid md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:gap-6'
                  : 'md:hidden',
              )}
              data-testid='datalist-card-list'
            >
              {paginatedItems.map((item) => (
                <Card key={item.id} size='md' variant='default'>
                  <CardHeader className='space-y-3'>
                    <div className='flex items-start justify-between gap-3'>
                      <div>
                        <CardTitle className='text-lg'>{item.title}</CardTitle>
                        <CardDescription>{item.owner}</CardDescription>
                      </div>
                      <span
                        className={clsx(
                          'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
                          STATUS_STYLES[item.status],
                        )}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </div>
                    <div>
                      <div className='flex items-center justify-between text-xs text-secondary-400'>
                        <span>{formatProgress(item.progress)}</span>
                        <span>{item.progress >= 100 ? '已满' : '进行中'}</span>
                      </div>
                      <div className='mt-1 h-2 w-full rounded-full bg-slate-100'>
                        <div
                          className='h-2 rounded-full bg-primary-500 transition-all'
                          style={{ width: `${Math.min(100, Math.max(0, item.progress))}%` }}
                          role='progressbar'
                          aria-label='达成率进度条'
                          aria-valuenow={Math.round(item.progress)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        />
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className='flex flex-col gap-3 text-sm'>
                    <div className='flex items-center justify-between'>
                      <span className='text-secondary-500'>单价</span>
                      <span className='font-medium text-secondary-900'>
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <div className='flex items-center justify-between'>
                      <span className='text-secondary-500'>目标件数</span>
                      <span className='font-medium text-secondary-900'>
                        {item.target.toLocaleString()}
                      </span>
                    </div>
                    <div className='flex items-center justify-between'>
                      <span className='text-secondary-500'>剩余时间</span>
                      <span className='font-medium text-secondary-900'>
                        {item.timeRemainingLabel ?? formatTimeRemaining(item.timeRemainingHours)}
                      </span>
                    </div>
                  </CardContent>

                  <CardActions>
                    <button
                      type='button'
                      onClick={() => onAction?.(item)}
                      className='inline-flex flex-1 items-center justify-center rounded-full bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
                    >
                      {CTA_LABELS[item.cta]}
                    </button>
                  </CardActions>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <DataListPagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={derivedTotalItems}
        pageCount={pageCount}
        onChange={handlePageChange}
      />
    </div>
  );
}
