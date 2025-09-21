'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import LoadingButton from '../../components/LoadingButton';
import { UserProfile } from '../../components/dashboard/UserProfile';
import { Navigation } from '../../components/layout/Navigation';
import { ErrorCard } from '../../components/ui/ErrorCard';
import { LoadingCard } from '../../components/ui/LoadingSpinner';
import { useUser } from '../../lib/hooks/useUser';

function CreatorUpgradeCallout({
  defaultDisplayName,
  onSuccess,
}: {
  defaultDisplayName?: string;
  onSuccess: () => void;
}) {
  const [displayName, setDisplayName] = useState(defaultDisplayName ?? '');
  const [domain, setDomain] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    if (!displayName || !domain || !portfolioLink) {
      setMessage({ type: 'error', text: '请填写昵称、领域和至少一个作品链接。' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/roles/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName,
          domain,
          portfolioLinks: [portfolioLink],
          bio,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        setMessage({ type: 'error', text: payload?.message ?? '提交失败，请稍后再试。' });
        return;
      }

      setMessage({ type: 'success', text: '申请已提交，我们会尽快完成审批。' });
      onSuccess();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '网络异常，请稍后再试。',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='rounded-lg border border-amber-200 bg-amber-50 p-6 shadow-sm'>
      <h2 className='flex items-center text-xl font-semibold text-amber-900'>
        <span className='mr-2 text-2xl'>🚀</span>
        想要发布项目？申请创作者身份
      </h2>
      <p className='mt-2 text-sm text-amber-800'>填写基本信息，我们将在 1 小时内完成初审。</p>

      <form className='mt-4 grid gap-4 md:grid-cols-2' onSubmit={handleSubmit}>
        <label className='flex flex-col text-sm text-amber-900' htmlFor='upgrade-display-name'>
          昵称
          <input
            id='upgrade-display-name'
            className='mt-1 rounded-md border border-amber-200 bg-white px-3 py-2 text-amber-900 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400'
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder='创作者昵称'
          />
        </label>

        <label className='flex flex-col text-sm text-amber-900' htmlFor='upgrade-domain'>
          创作领域
          <input
            id='upgrade-domain'
            className='mt-1 rounded-md border border-amber-200 bg-white px-3 py-2 text-amber-900 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400'
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            placeholder='例如：插画 / 音乐 / 手工'
          />
        </label>

        <label
          className='md:col-span-2 flex flex-col text-sm text-amber-900'
          htmlFor='upgrade-portfolio'
        >
          代表作品链接
          <input
            id='upgrade-portfolio'
            className='mt-1 rounded-md border border-amber-200 bg-white px-3 py-2 text-amber-900 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400'
            value={portfolioLink}
            onChange={(event) => setPortfolioLink(event.target.value)}
            placeholder='https://example.com/portfolio'
          />
        </label>

        <label className='md:col-span-2 flex flex-col text-sm text-amber-900' htmlFor='upgrade-bio'>
          自我介绍（可选）
          <textarea
            id='upgrade-bio'
            className='mt-1 h-24 rounded-md border border-amber-200 bg-white px-3 py-2 text-amber-900 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400'
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder='向审核团队介绍你的创作背景与代表作品'
          />
        </label>

        {message && (
          <div
            className={`md:col-span-2 rounded-lg px-4 py-3 text-sm ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className='md:col-span-2 text-right'>
          <LoadingButton type='submit' loading={loading} loadingText='提交申请中...'>
            提交创作者申请
          </LoadingButton>
        </div>
      </form>
    </div>
  );
}

export default function DashboardPage() {
  const {
    user,
    loading,
    error,
    logout,
    refresh,
    roles,
    hasRole,
    sessionNotice,
    acknowledgeSessionNotice,
  } = useUser();

  if (error?.code === 'UNAUTHORIZED') {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='mx-auto max-w-2xl px-4 pt-16'>
          <ErrorCard error={error} />
        </div>
      </div>
    );
  }

  const displayName = user?.profile?.displayName ?? (user ? `用户 ${user.id}` : undefined);
  const isCreator = hasRole('creator');
  const isFan = hasRole('fan');

  return (
    <div className='min-h-screen bg-gray-50'>
      <Navigation
        userDisplayName={displayName}
        onLogout={logout}
        logoutLoading={loading}
        roles={roles}
        sessionNotice={sessionNotice}
        onSessionNoticeDismiss={acknowledgeSessionNotice}
      />

      <main className='mx-auto max-w-7xl py-6 sm:px-6 lg:px-8'>
        <div className='px-4 py-6 sm:px-0'>
          <div className='mb-8'>
            <h1 className='text-3xl font-bold text-gray-900'>
              {isCreator ? '创作者工作台' : '个人控制中心'}
            </h1>
            <p className='mt-2 text-gray-600'>
              {isCreator
                ? '查看创作数据、管理项目，与粉丝保持联系。'
                : '掌控账户信息，体验粉丝与创作者的双重乐趣。'}
            </p>
          </div>

          <div className='space-y-6'>
            {loading && <LoadingCard message='正在加载用户信息...' />}

            {error && error.code !== 'UNAUTHORIZED' && (
              <ErrorCard error={error} onRetry={refresh} />
            )}

            {user && !loading && (
              <>
                <UserProfile user={user} roles={roles} onRefresh={refresh} />

                {!isCreator && isFan && (
                  <CreatorUpgradeCallout defaultDisplayName={displayName} onSuccess={refresh} />
                )}

                <div className='rounded-lg border border-gray-200 bg-white p-6 shadow-sm'>
                  <h2 className='text-xl font-semibold text-gray-900'>快捷入口</h2>
                  <p className='mt-1 text-sm text-gray-500'>根据你的角色组合为你推荐的常用操作。</p>
                  <div className='mt-4 grid gap-4 md:grid-cols-3'>
                    {isCreator && (
                      <Link
                        href='/projects'
                        className='rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-200 hover:bg-primary-50'
                      >
                        <h3 className='font-medium text-gray-900'>发布新项目</h3>
                        <p className='mt-1 text-sm text-gray-600'>快速创建众筹或增值服务项目</p>
                      </Link>
                    )}
                    {isFan && (
                      <Link
                        href='/discover'
                        className='rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-200 hover:bg-primary-50'
                      >
                        <h3 className='font-medium text-gray-900'>发现创作者</h3>
                        <p className='mt-1 text-sm text-gray-600'>探索正在预热的创意项目</p>
                      </Link>
                    )}
                    <Link
                      href='/orders'
                      className='rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-200 hover:bg-primary-50'
                    >
                      <h3 className='font-medium text-gray-900'>我的订单</h3>
                      <p className='mt-1 text-sm text-gray-600'>查看支持记录与项目进度</p>
                    </Link>
                    <Link
                      href='/profile'
                      className='rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-200 hover:bg-primary-50'
                    >
                      <h3 className='font-medium text-gray-900'>完善资料</h3>
                      <p className='mt-1 text-sm text-gray-600'>补充个人介绍，让粉丝更了解你</p>
                    </Link>
                  </div>
                </div>

                <div className='rounded-lg border border-gray-200 bg-white p-6 text-center shadow-sm text-gray-500'>
                  <svg
                    className='mx-auto mb-4 h-12 w-12 text-gray-300'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                    />
                  </svg>
                  <p>最新动态即将上线，敬请期待～</p>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
