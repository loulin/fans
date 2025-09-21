'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { Navigation } from '@/components/layout/Navigation';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { LoadingCard } from '@/components/ui/LoadingSpinner';
import { useUser } from '@/lib/hooks/useUser';

export default function ProjectsPage() {
  const { user, roles, hasRole, loading, error, logout, sessionNotice, acknowledgeSessionNotice } =
    useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      const allowed = hasRole('creator') || hasRole('admin');
      if (!allowed) {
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
    content = <LoadingCard message='正在加载项目工作台...' />;
  } else if (hasAccess) {
    content = (
      <div className='space-y-6 rounded-xl bg-white p-8 shadow-sm'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>项目控制中心</h1>
          <p className='mt-2 text-sm text-gray-600'>创建、管理和分析你的创意项目。</p>
        </div>

        <div className='grid gap-4 md:grid-cols-2'>
          <Link
            href='/projects/new'
            className='rounded-lg border border-gray-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
          >
            <h2 className='text-lg font-semibold text-gray-900'>发布新项目</h2>
            <p className='mt-2 text-sm text-gray-600'>选择模板、配置目标和回报，快速上线新品。</p>
          </Link>

          <Link
            href='/analytics'
            className='rounded-lg border border-gray-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
          >
            <h2 className='text-lg font-semibold text-gray-900'>查看项目数据</h2>
            <p className='mt-2 text-sm text-gray-600'>
              了解曝光、转化与支持趋势，优化你的创作策略。
            </p>
          </Link>

          <div className='rounded-lg border border-dashed border-gray-300 p-5 text-sm text-gray-500'>
            项目列表与详情页正在构建中，敬请期待。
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
