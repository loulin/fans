'use client';

import { Navigation } from '@/components/layout/Navigation';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { LoadingCard } from '@/components/ui/LoadingSpinner';
import { useUser } from '@/lib/hooks/useUser';

export default function ProfilePage() {
  const { user, roles, loading, error, logout, sessionNotice, acknowledgeSessionNotice } =
    useUser();

  if (error?.code === 'UNAUTHORIZED') {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='mx-auto max-w-2xl px-4 pt-16'>
          <ErrorCard error={error} />
        </div>
      </div>
    );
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
      <main className='mx-auto max-w-4xl px-4 py-10'>
        {loading || !user ? (
          <LoadingCard message='正在加载资料...' />
        ) : (
          <div className='space-y-6 rounded-xl bg-white p-8 shadow-sm'>
            <div>
              <h1 className='text-2xl font-bold text-gray-900'>个人资料</h1>
              <p className='mt-2 text-sm text-gray-600'>
                完善你的头像、简介与社交链接，向粉丝展示最真实的状态。
              </p>
            </div>

            <div className='rounded-lg border border-dashed border-gray-300 p-6 text-sm text-gray-500'>
              资料编辑表单正在开发中，现阶段请在申请创作者时补充必要信息。
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
