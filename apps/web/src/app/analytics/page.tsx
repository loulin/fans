'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { Navigation } from '@/components/layout/Navigation';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { LoadingCard } from '@/components/ui/LoadingSpinner';
import { useUser } from '@/lib/hooks/useUser';

export default function AnalyticsPage() {
  const { user, roles, hasRole, loading, error, logout, sessionNotice, acknowledgeSessionNotice } =
    useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (!(hasRole('creator') || hasRole('admin'))) {
        router.replace('/403');
      }
    }
  }, [loading, user, hasRole, router]);

  if (error?.code === 'UNAUTHORIZED') {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='mx-auto max-w-2xl px-4 pt-16'>
          <ErrorCard error={error} />
        </div>
      </div>
    );
  }

  const hasAccess = hasRole('creator') || hasRole('admin');

  let content: ReactNode;
  if (loading || !user) {
    content = <LoadingCard message='正在加载数据分析...' />;
  } else if (hasAccess) {
    content = (
      <div className='space-y-6 rounded-xl bg-white p-8 shadow-sm'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>创作数据概览</h1>
          <p className='mt-2 text-sm text-gray-600'>
            观测收入、粉丝增长与订单表现，及时优化创作策略。
          </p>
        </div>

        <div className='grid gap-4 md:grid-cols-2'>
          <Link
            href='/analytics/overview'
            className='rounded-lg border border-gray-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
          >
            <h2 className='text-lg font-semibold text-gray-900'>数据仪表盘</h2>
            <p className='mt-2 text-sm text-gray-600'>查看关键指标、留存曲线与粉丝结构。</p>
          </Link>

          <Link
            href='/analytics/orders'
            className='rounded-lg border border-gray-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
          >
            <h2 className='text-lg font-semibold text-gray-900'>订单与转化</h2>
            <p className='mt-2 text-sm text-gray-600'>分析支持来源、商品表现与渠道转化。</p>
          </Link>

          <div className='rounded-lg border border-dashed border-gray-300 p-5 text-sm text-gray-500 md:col-span-2'>
            可视化模块与导出报表功能正在开发中，敬请期待。
          </div>
        </div>
      </div>
    );
  } else {
    content = <LoadingCard message='正在检测权限...' />;
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <Navigation
        userDisplayName={user?.profile?.displayName ?? (user ? `用户 ${user.id}` : undefined)}
        onLogout={logout}
        logoutLoading={loading}
        roles={roles}
        sessionNotice={sessionNotice}
        onSessionNoticeDismiss={acknowledgeSessionNotice}
      />
      <main className='mx-auto max-w-5xl px-4 py-10'>{content}</main>
    </div>
  );
}
