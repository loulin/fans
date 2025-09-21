'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { Navigation } from '@/components/layout/Navigation';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { LoadingCard } from '@/components/ui/LoadingSpinner';
import { useUser } from '@/lib/hooks/useUser';

export default function DiscoverPage() {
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
    content = <LoadingCard message='正在为你加载精彩内容...' />;
  } else if (hasAccess) {
    content = (
      <div className='space-y-6 rounded-xl bg-white p-8 shadow-sm'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>发现创作者</h1>
          <p className='mt-2 text-sm text-gray-600'>根据关注、热度与推荐算法，为你精选最新项目。</p>
        </div>

        <div className='rounded-lg border border-dashed border-gray-300 p-6 text-sm text-gray-500'>
          内容 feed 即将上线，敬请期待。想支持创作者？试试访问
          <Link href='/projects' className='ml-1 text-primary-600 underline'>
            项目页
          </Link>
          。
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
