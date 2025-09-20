'use client';

import { UserProfile } from '../../components/dashboard/UserProfile';
import { Navigation } from '../../components/layout/Navigation';
import { ErrorCard } from '../../components/ui/ErrorCard';
import { LoadingCard } from '../../components/ui/LoadingSpinner';
import { useUser } from '../../lib/hooks/useUser';

export default function DashboardPage() {
  const { user, loading, error, logout, refresh } = useUser();

  // 如果有认证错误，显示登录提示
  if (error?.code === 'UNAUTHORIZED') {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='max-w-2xl mx-auto pt-16 px-4'>
          <ErrorCard error={error} />
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* 导航栏 */}
      <Navigation
        userDisplayName={user?.profile?.displayName ?? (user ? `用户 ${user.id}` : undefined)}
        onLogout={logout}
        logoutLoading={loading}
      />

      {/* 主内容区域 */}
      <main className='max-w-7xl mx-auto py-6 sm:px-6 lg:px-8'>
        <div className='px-4 py-6 sm:px-0'>
          {/* 页面标题 */}
          <div className='mb-8'>
            <h1 className='text-3xl font-bold text-gray-900'>仪表板</h1>
            <p className='mt-2 text-gray-600'>欢迎回到粉丝创作者平台！这里是您的个人控制中心。</p>
          </div>

          {/* 内容区域 */}
          <div className='space-y-6'>
            {loading && <LoadingCard message='正在加载用户信息...' />}

            {error && error.code !== 'UNAUTHORIZED' && (
              <ErrorCard error={error} onRetry={refresh} />
            )}

            {user && !loading && (
              <>
                {/* 用户信息卡片 */}
                <UserProfile user={user} onRefresh={refresh} />

                {/* 快速操作卡片 */}
                <div className='bg-white rounded-lg shadow-sm border border-gray-200 p-6'>
                  <h2 className='text-xl font-semibold text-gray-900 mb-4'>快速操作</h2>
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <button
                      type='button'
                      className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left'
                    >
                      <div className='flex items-center mb-2'>
                        <svg
                          className='w-6 h-6 text-blue-600 mr-2'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M12 6v6m0 0v6m0-6h6m-6 0H6'
                          />
                        </svg>
                        <span className='font-medium text-gray-900'>创建项目</span>
                      </div>
                      <p className='text-sm text-gray-600'>开始您的创作之旅</p>
                    </button>

                    <button
                      type='button'
                      className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left'
                    >
                      <div className='flex items-center mb-2'>
                        <svg
                          className='w-6 h-6 text-green-600 mr-2'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
                          />
                        </svg>
                        <span className='font-medium text-gray-900'>编辑资料</span>
                      </div>
                      <p className='text-sm text-gray-600'>完善您的个人信息</p>
                    </button>

                    <button
                      type='button'
                      className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left'
                    >
                      <div className='flex items-center mb-2'>
                        <svg
                          className='w-6 h-6 text-purple-600 mr-2'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                          />
                        </svg>
                        <span className='font-medium text-gray-900'>查看统计</span>
                      </div>
                      <p className='text-sm text-gray-600'>了解您的创作数据</p>
                    </button>
                  </div>
                </div>

                {/* 最近活动 */}
                <div className='bg-white rounded-lg shadow-sm border border-gray-200 p-6'>
                  <h2 className='text-xl font-semibold text-gray-900 mb-4'>最近活动</h2>
                  <div className='text-center py-8 text-gray-500'>
                    <svg
                      className='w-12 h-12 mx-auto mb-4 text-gray-300'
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
                    <p>暂无最近活动</p>
                    <p className='text-sm mt-1'>开始创作后，您的活动记录将显示在这里</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
