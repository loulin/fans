'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { Navigation } from '@/components/layout/Navigation';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { LoadingCard } from '@/components/ui/LoadingSpinner';
import { useUser } from '@/lib/hooks/useUser';

export default function SupportPage() {
  const { user, roles, hasRole, loading, error, logout, sessionNotice, acknowledgeSessionNotice } =
    useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (!(hasRole('fan') || hasRole('admin'))) {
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

  const hasAccess = hasRole('fan') || hasRole('admin');

  let content: ReactNode;
  if (loading || !user) {
    content = <LoadingCard message='正在加载支持通道...' />;
  } else if (hasAccess) {
    content = (
      <div className='space-y-6 rounded-xl bg-white p-8 shadow-sm'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>快速支持中心</h1>
          <p className='mt-2 text-sm text-gray-600'>
            遇到订单、支付或创作者相关问题？我们随时在这里。
          </p>
        </div>

        <div className='space-y-4'>
          <div className='rounded-lg border border-primary-200 bg-primary-50 p-5 text-sm text-primary-800'>
            <p className='font-semibold'>客服通道</p>
            <p className='mt-1'>工作日 09:00 - 22:00，15 分钟内必回应。</p>
            <p className='mt-2'>
              邮箱：support@fans-platform.com
              <br />
              微信：FansSupport
            </p>
          </div>
          <div className='rounded-lg border border-dashed border-gray-300 p-5 text-sm text-gray-500'>
            在线工单系统即将上线，可跟踪问题状态与处理进度。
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
      <main className='mx-auto max-w-3xl px-4 py-10'>{content}</main>
    </div>
  );
}
