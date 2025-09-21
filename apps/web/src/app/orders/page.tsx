'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { Navigation } from '@/components/layout/Navigation';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { LoadingCard } from '@/components/ui/LoadingSpinner';
import { useUser } from '@/lib/hooks/useUser';

export default function OrdersPage() {
  const { user, roles, hasRole, loading, error, logout, sessionNotice, acknowledgeSessionNotice } =
    useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (!(hasRole('fan') || hasRole('creator') || hasRole('admin'))) {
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

  const hasAccess = hasRole('fan') || hasRole('creator') || hasRole('admin');

  let content: ReactNode;
  if (loading || !user) {
    content = <LoadingCard message='正在加载订单信息...' />;
  } else if (hasAccess) {
    content = (
      <div className='space-y-6 rounded-xl bg-white p-8 shadow-sm'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>订单中心</h1>
          <p className='mt-2 text-sm text-gray-600'>查看支持记录与项目履约进度。</p>
        </div>

        <div className='rounded-lg border border-dashed border-gray-300 p-6 text-sm text-gray-500'>
          订单列表模块正在搭建中。未来你可以在这里查看支付状态、物流进度和回报发放情况。
        </div>

        <div className='grid gap-4 md:grid-cols-2'>
          <Link
            href='/support'
            className='rounded-lg border border-gray-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
          >
            <h2 className='text-lg font-semibold text-gray-900'>遇到问题？</h2>
            <p className='mt-2 text-sm text-gray-600'>快速联系平台客服，获取订单协助。</p>
          </Link>
          <Link
            href='/profile'
            className='rounded-lg border border-gray-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
          >
            <h2 className='text-lg font-semibold text-gray-900'>完善收货信息</h2>
            <p className='mt-2 text-sm text-gray-600'>确保你的支持回报能够顺利送达。</p>
          </Link>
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
