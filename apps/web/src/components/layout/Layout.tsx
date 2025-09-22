'use client';

import {
  Fragment, type ReactNode, useEffect, useMemo, useState,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog, Transition } from '@headlessui/react';
import {
  Bars3Icon,
  BellAlertIcon,
  ChevronDoubleLeftIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';

import { useUser } from '@/lib/hooks/useUser';
import {
  getNavigationItems,
  type LayoutNavigationItem,
  type LayoutNavigationVariant,
  type UserRole,
} from './navigation';

const DEFAULT_ROLES: UserRole[] = ['creator', 'fan'];

interface LayoutProps {
  children: ReactNode;
  /**
   * Optional override for the displayed brand name.
   */
  brandName?: string;
  /**
   * Allows pages to predefine fallback roles before the user profile resolves.
   */
  roles?: UserRole[];
  /**
   * Optional footer appended beneath the main content area (above the mobile tab bar).
   */
  footer?: ReactNode;
}

interface NavigationRailProps {
  items: LayoutNavigationItem[];
  currentPath: string;
  onNavigate?: () => void;
  variant: LayoutNavigationVariant;
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    /* istanbul ignore next */
    if (typeof window === 'undefined') {
      return undefined;
    }

    const mediaList = window.matchMedia(query);
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches);

    // Set initial value
    setMatches(mediaList.matches);

    mediaList.addEventListener('change', listener);
    return () => mediaList.removeEventListener('change', listener);
  }, [query]);

  // Return false during SSR and initial render to prevent hydration mismatch
  return hasMounted ? matches : false;
}

function NavigationRail({
  items, currentPath, onNavigate, variant,
}: NavigationRailProps) {
  return (
    <nav
      aria-label={variant === 'sidebar' ? '主导航' : '底部导航'}
      className={clsx('space-y-1', {
        'px-3 py-4': variant === 'sidebar',
        'flex items-center justify-between': variant === 'tab',
      })}
      role={variant === 'tab' ? 'tablist' : undefined}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentPath === item.href || currentPath.startsWith(`${item.href}/`);

        if (variant === 'sidebar') {
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              className={clsx(
                'group flex items-center rounded-xl px-3 py-2 text-sm font-medium',
                'transition-colors duration-200',
                isActive
                  ? 'bg-primary-100 text-primary-700 shadow-sm'
                  : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900',
              )}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className='mr-3 h-5 w-5 flex-shrink-0' aria-hidden='true' />
              <span className='truncate'>{item.label}</span>
            </Link>
          );
        }

        return (
          <Link
            key={item.id}
            href={item.href}
            onClick={onNavigate}
            role='tab'
            aria-selected={isActive}
            aria-current={isActive ? 'page' : undefined}
            className={clsx(
              'flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-2 text-xs font-medium',
              'transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
              isActive
                ? 'bg-primary-600/10 text-primary-600 shadow-sm'
                : 'text-secondary-500 hover:text-primary-600',
            )}
          >
            <Icon
              className={clsx('h-6 w-6', isActive ? 'scale-105' : 'opacity-80')}
              aria-hidden='true'
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Layout({
  children,
  brandName = '粉丝创作者平台',
  roles = DEFAULT_ROLES,
  footer,
}: LayoutProps) {
  const {
    user,
    roles: resolvedRoles,
    logout,
    loading,
    sessionNotice: hasSessionNotice,
    acknowledgeSessionNotice,
  } = useUser();
  const pathname = usePathname();
  const effectiveRoles = useMemo(() => {
    const filteredUserRoles = resolvedRoles
      .filter((role): role is UserRole => role === 'creator' || role === 'fan')
      .map((role) => role as UserRole);
    if (filteredUserRoles.length > 0) {
      return filteredUserRoles;
    }
    // 如果尚在加载或接口返回无角色时，使用默认菜单兜底
    if (loading) {
      return DEFAULT_ROLES;
    }
    if (roles.length > 0) {
      return roles;
    }
    return DEFAULT_ROLES;
  }, [resolvedRoles, roles, loading]);

  const sidebarItems = useMemo(
    () => getNavigationItems(effectiveRoles, 'sidebar'),
    [effectiveRoles],
  );
  const tabItems = useMemo(() => getNavigationItems(effectiveRoles, 'tab'), [effectiveRoles]);

  const userDisplayName = useMemo(() => {
    if (!user) {
      return '访客模式';
    }
    return user.profile?.displayName ?? '粉丝';
  }, [user]);
  const isAuthenticated = Boolean(user);
  const handleLogout = () => logout();

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const canShowDrawer = useMediaQuery('(min-width: 900px)');
  const isMobile = !canShowDrawer;
  const isTabletDrawer = !isDesktop && canShowDrawer;

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isTabletDrawerOpen, setIsTabletDrawerOpen] = useState(true);

  useEffect(() => {
    if (isDesktop) {
      setIsMobileNavOpen(false);
      setIsTabletDrawerOpen(false);
      return;
    }

    if (isTabletDrawer) {
      setIsTabletDrawerOpen(true);
      setIsMobileNavOpen(false);
      return;
    }

    setIsTabletDrawerOpen(false);
  }, [isDesktop, isTabletDrawer]);

  const dismissMobileNav = () => setIsMobileNavOpen(false);
  const dismissTabletDrawer = () => setIsTabletDrawerOpen(false);

  return (
    <div className='min-h-screen bg-slate-50 text-secondary-900'>
      <div className='flex min-h-screen w-full'>
        {isDesktop && (
          <aside className='hidden lg:flex lg:w-72 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white lg:shadow-sm'>
            <div className='flex items-center justify-between px-4 py-5'>
              <Link href='/' className='text-lg font-semibold text-primary-700'>
                {brandName}
              </Link>
              <BellAlertIcon className='h-5 w-5 text-primary-500' aria-hidden='true' />
            </div>
            <NavigationRail items={sidebarItems} currentPath={pathname} variant='sidebar' />
          </aside>
        )}

        <div className='flex min-h-screen flex-1 flex-col lg:pl-0'>
          {hasSessionNotice && (
            <div className='border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800'>
              <div className='mx-auto flex max-w-6xl items-center justify-between gap-3'>
                <span>角色权限已更新，请刷新导航以获取最新体验。</span>
                <button
                  type='button'
                  className={clsx(
                    'rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800 transition',
                    'hover:text-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
                  )}
                  onClick={acknowledgeSessionNotice}
                >
                  我已知晓
                </button>
              </div>
            </div>
          )}

          <header className='sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80'>
            <div className='mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8'>
              <div className='flex items-center gap-3'>
                {!isDesktop && (
                  <button
                    type='button'
                    className={clsx(
                      'inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200',
                      'text-slate-600 shadow-sm transition',
                      'hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
                    )}
                    onClick={() => {
                      if (isTabletDrawer) {
                        setIsTabletDrawerOpen((prev) => !prev);
                      } else {
                        setIsMobileNavOpen(true);
                      }
                    }}
                    aria-label={isTabletDrawer ? '折叠或展开侧边导航' : '打开导航菜单'}
                  >
                    <Bars3Icon className='h-6 w-6' aria-hidden='true' />
                  </button>
                )}
                <Link href='/' className='text-lg font-semibold text-primary-700'>
                  {brandName}
                </Link>
              </div>

              <div className='flex items-center gap-3'>
                <span className='hidden text-sm text-secondary-600 sm:inline-flex'>
                  你好，
                  <span className='ml-1 font-semibold text-secondary-900'>{userDisplayName}</span>
                </span>
                {isAuthenticated && (
                  <button
                    type='button'
                    onClick={handleLogout}
                    disabled={loading}
                    className={clsx(
                      'inline-flex items-center rounded-full border border-primary-200',
                      'px-4 py-1.5 text-sm font-medium text-primary-700 transition',
                      'hover:bg-primary-50',
                      'disabled:cursor-not-allowed disabled:opacity-60',
                    )}
                  >
                    {loading ? '处理中...' : '安全退出'}
                  </button>
                )}
              </div>
            </div>
          </header>

          <main className='flex-1 px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-12'>
            <div className='mx-auto w-full max-w-6xl'>{children}</div>
          </main>

          {footer && (
            <div className='border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8'>
              {footer}
            </div>
          )}
        </div>
      </div>

      {!isDesktop && tabItems.length > 0 && (
        <div className='pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-4'>
          <div className='pointer-events-auto mx-4 w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-white/80'>
            <NavigationRail
              items={tabItems}
              currentPath={pathname}
              variant='tab'
              onNavigate={dismissMobileNav}
            />
          </div>
        </div>
      )}

      {/* Mobile full-screen navigation */}
      <Transition show={isMobile && isMobileNavOpen} as={Fragment}>
        <Dialog onClose={dismissMobileNav} className='relative z-40'>
          <Transition.Child
            as={Fragment}
            enter='ease-out duration-200'
            enterFrom='opacity-0'
            enterTo='opacity-100'
            leave='ease-in duration-150'
            leaveFrom='opacity-100'
            leaveTo='opacity-0'
          >
            <div className='fixed inset-0 bg-slate-900/40 backdrop-blur-sm' />
          </Transition.Child>

          <div className='fixed inset-0 flex'>
            <Transition.Child
              as={Fragment}
              enter='transform transition ease-out duration-200'
              enterFrom='-translate-x-full'
              enterTo='translate-x-0'
              leave='transform transition ease-in duration-150'
              leaveFrom='translate-x-0'
              leaveTo='-translate-x-full'
            >
              <Dialog.Panel className='relative flex w-80 max-w-[80%] flex-col bg-white pb-10 shadow-xl'>
                <div className='flex items-center justify-between border-b border-slate-100 px-4 py-4'>
                  <div>
                    <Dialog.Title as='p' className='text-base font-semibold text-primary-700'>
                      {brandName}
                    </Dialog.Title>
                    {isAuthenticated && (
                      <p className='text-xs text-secondary-500'>你好，{userDisplayName}</p>
                    )}
                  </div>
                  <button
                    type='button'
                    onClick={dismissMobileNav}
                    className='rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
                    aria-label='关闭导航菜单'
                  >
                    <XMarkIcon className='h-5 w-5' aria-hidden='true' />
                  </button>
                </div>

                <div className='flex-1 overflow-y-auto px-3 py-4'>
                  <NavigationRail
                    items={sidebarItems}
                    currentPath={pathname}
                    variant='sidebar'
                    onNavigate={dismissMobileNav}
                  />
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>

      {/* Tablet drawer navigation */}
      <Transition show={isTabletDrawer && isTabletDrawerOpen} as={Fragment}>
        <Dialog onClose={dismissTabletDrawer} className='relative z-30'>
          <Transition.Child
            as={Fragment}
            enter='ease-out duration-200'
            enterFrom='opacity-0'
            enterTo='opacity-100'
            leave='ease-in duration-150'
            leaveFrom='opacity-100'
            leaveTo='opacity-0'
          >
            <div className='fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]' aria-hidden='true' />
          </Transition.Child>

          <div className='fixed inset-y-0 left-0 flex max-w-full pr-10'>
            <Transition.Child
              as={Fragment}
              enter='transform transition ease-out duration-200'
              enterFrom='-translate-x-full'
              enterTo='translate-x-0'
              leave='transform transition ease-in duration-150'
              leaveFrom='translate-x-0'
              leaveTo='-translate-x-full'
            >
              <Dialog.Panel className='relative flex h-full w-72 max-w-[80vw] flex-col overflow-hidden rounded-r-3xl border border-slate-200 bg-white shadow-2xl'>
                <div className='flex items-center justify-between border-b border-slate-200 px-4 py-5'>
                  <div>
                    <Dialog.Title as='p' className='text-base font-semibold text-primary-700'>
                      {brandName}
                    </Dialog.Title>
                    {isAuthenticated && (
                      <p className='text-xs text-secondary-500'>你好，{userDisplayName}</p>
                    )}
                  </div>
                  <button
                    type='button'
                    onClick={dismissTabletDrawer}
                    className='flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
                    aria-label='收起导航'
                  >
                    <ChevronDoubleLeftIcon className='h-5 w-5' aria-hidden='true' />
                  </button>
                </div>

                <div className='flex-1 overflow-y-auto'>
                  <div className='px-2 py-4'>
                    <NavigationRail
                      items={sidebarItems}
                      currentPath={pathname}
                      variant='sidebar'
                      onNavigate={dismissTabletDrawer}
                    />
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}

Layout.displayName = 'Layout';
