'use client';

import { useState } from 'react';

import { LogoutConfirmDialog } from '../ui/LogoutConfirmDialog';

interface NavigationProps {
  userDisplayName?: string | undefined;
  onLogout: () => Promise<void>;
  logoutLoading?: boolean;
}

export function Navigation({ userDisplayName, onLogout, logoutLoading = false }: NavigationProps) {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogoutClick = (): void => {
    setShowLogoutDialog(true);
  };

  const handlePlaceholderNavigation = (): void => {
    // 未来替换为真实导航逻辑
  };

  const handleLogoutConfirm = async (): Promise<void> => {
    await onLogout();
    setShowLogoutDialog(false);
  };

  const handleLogoutCancel = (): void => {
    setShowLogoutDialog(false);
  };

  return (
    <>
      <nav className='bg-white shadow-sm border-b border-gray-200'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex justify-between h-16'>
            {/* 左侧：Logo 和导航 */}
            <div className='flex items-center'>
              <div className='flex-shrink-0'>
                <h1 className='text-xl font-bold text-gray-900'>粉丝创作者平台</h1>
              </div>
              <div className='hidden md:ml-6 md:flex md:space-x-8'>
                <a
                  href='/dashboard'
                  className='text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-blue-500 text-sm font-medium'
                >
                  仪表板
                </a>
                <button
                  type='button'
                  onClick={handlePlaceholderNavigation}
                  className='text-gray-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium'
                >
                  项目
                </button>
                <button
                  type='button'
                  onClick={handlePlaceholderNavigation}
                  className='text-gray-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium'
                >
                  订单
                </button>
              </div>
            </div>

            {/* 右侧：用户菜单 */}
            <div className='flex items-center'>
              <div className='flex items-center space-x-4'>
                {userDisplayName && (
                  <span className='text-sm text-gray-700'>
                    欢迎，
                    {userDisplayName}
                  </span>
                )}
                <button
                  type='button'
                  onClick={handleLogoutClick}
                  disabled={logoutLoading}
                  className='bg-gray-800 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {logoutLoading ? '登出中...' : '登出'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 移动端菜单 */}
        <div className='md:hidden'>
          <div className='pt-2 pb-3 space-y-1 sm:px-3'>
            <a
              href='/dashboard'
              className='text-gray-900 block px-3 py-2 rounded-md text-base font-medium bg-gray-50'
            >
              仪表板
            </a>
            <button
              type='button'
              onClick={handlePlaceholderNavigation}
              className='text-gray-500 hover:text-gray-700 block px-3 py-2 rounded-md text-base font-medium'
            >
              项目
            </button>
            <button
              type='button'
              onClick={handlePlaceholderNavigation}
              className='text-gray-500 hover:text-gray-700 block px-3 py-2 rounded-md text-base font-medium'
            >
              订单
            </button>
          </div>
        </div>
      </nav>

      <LogoutConfirmDialog
        isOpen={showLogoutDialog}
        onClose={handleLogoutCancel}
        onConfirm={handleLogoutConfirm}
        loading={logoutLoading}
      />
    </>
  );
}
