'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';

import { LogoutConfirmDialog } from '../ui/LogoutConfirmDialog';

interface NavigationProps {
  userDisplayName?: string | undefined;
  onLogout: () => Promise<void>;
  logoutLoading?: boolean;
  roles?: string[];
  sessionNotice?: boolean;
  onSessionNoticeDismiss?: () => void;
}

interface NavItem {
  label: string;
  href: string;
}

const CREATOR_NAV: NavItem[] = [
  { label: '仪表板', href: '/dashboard' },
  { label: '项目', href: '/projects' },
  { label: '数据分析', href: '/analytics' },
  { label: '订单', href: '/orders' },
  { label: '个人资料', href: '/profile' },
];

const FAN_NAV: NavItem[] = [
  { label: '发现', href: '/discover' },
  { label: '我的关注', href: '/favorites' },
  { label: '订单', href: '/orders' },
  { label: '个人资料', href: '/profile' },
];

function dedupeNav(items: NavItem[]): NavItem[] {
  const seen = new Set<string>();
  const result: NavItem[] = [];
  items.forEach((item) => {
    if (!seen.has(item.href)) {
      seen.add(item.href);
      result.push(item);
    }
  });
  return result;
}

export function Navigation({
  userDisplayName,
  onLogout,
  logoutLoading = false,
  roles = [],
  sessionNotice = false,
  onSessionNoticeDismiss,
}: NavigationProps) {
  const pathname = usePathname();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const navItems = useMemo(() => {
    const items: NavItem[] = [];
    if (roles.includes('creator')) {
      items.push(...CREATOR_NAV);
    }
    if (roles.includes('fan')) {
      items.push(...FAN_NAV);
    }
    if (items.length === 0) {
      items.push({ label: '仪表板', href: '/dashboard' });
    }
    return dedupeNav(items);
  }, [roles]);

  const showQuickSupport = roles.includes('fan');

  const handleLogoutClick = (): void => {
    setShowLogoutDialog(true);
  };

  const handleLogoutConfirm = async (): Promise<void> => {
    await onLogout();
    setShowLogoutDialog(false);
  };

  const handleLogoutCancel = (): void => {
    setShowLogoutDialog(false);
  };

  const renderNavLink = (item: NavItem, isMobile = false) => {
    const isActive = pathname === item.href;
    const baseClasses = isMobile
      ? 'block px-3 py-2 rounded-md text-base font-medium'
      : 'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium';
    const activeClasses = isMobile
      ? 'bg-gray-100 text-gray-900'
      : 'border-primary-500 text-gray-900';
    const inactiveClasses = isMobile
      ? 'text-gray-500 hover:text-gray-700'
      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300';

    return (
      <Link
        key={item.href}
        href={item.href}
        className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <>
      {sessionNotice && (
        <div className='border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800'>
          <div className='mx-auto flex max-w-7xl items-center justify-between'>
            <span>角色权限已更新，请刷新导航以获取最新体验。</span>
            <button
              type='button'
              className='rounded-md px-2 py-1 text-xs font-medium uppercase tracking-wide text-amber-800 hover:text-amber-900'
              onClick={() => onSessionNoticeDismiss?.()}
            >
              我已知晓
            </button>
          </div>
        </div>
      )}

      <nav className='border-b border-gray-200 bg-white shadow-sm'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <div className='flex h-16 justify-between'>
            <div className='flex items-center'>
              <Link href='/' className='text-xl font-bold text-gray-900'>
                粉丝创作者平台
              </Link>
              <div className='hidden md:ml-6 md:flex md:space-x-8'>
                {navItems.map((item) => renderNavLink(item))}
              </div>
            </div>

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
                  className='rounded-md bg-gray-800 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50'
                >
                  {logoutLoading ? '登出中...' : '登出'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className='md:hidden'>
          <div className='space-y-1 px-4 pb-3 pt-2'>
            {navItems.map((item) => renderNavLink(item, true))}
          </div>
          {showQuickSupport && (
            <div className='border-t border-gray-200 px-4 pb-4'>
              <Link
                href='/support'
                className='block rounded-lg bg-primary-50 px-4 py-3 text-center text-sm font-medium text-primary-700'
              >
                快速支持
              </Link>
            </div>
          )}
        </div>
      </nav>

      {showQuickSupport && (
        <div className='hidden border-b border-gray-100 bg-primary-50/70 py-2 text-center text-sm text-primary-700 md:block'>
          <Link href='/support' className='font-medium hover:underline'>
            💡 快速支持：一键为喜爱的创作者打 call
          </Link>
        </div>
      )}

      <LogoutConfirmDialog
        isOpen={showLogoutDialog}
        onClose={handleLogoutCancel}
        onConfirm={handleLogoutConfirm}
        loading={logoutLoading}
      />
    </>
  );
}
