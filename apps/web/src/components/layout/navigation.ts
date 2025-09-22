import type { ComponentType, SVGProps } from 'react';
import {
  Bars3BottomLeftIcon,
  ChartBarIcon,
  HeartIcon,
  HomeModernIcon,
  InboxStackIcon,
  Squares2X2Icon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';

export type UserRole = 'creator' | 'fan';

export type LayoutNavigationVariant = 'sidebar' | 'tab';

export type LayoutNavigationIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface LayoutNavigationItem {
  id: string;
  label: string;
  href: string;
  icon: LayoutNavigationIcon;
  roles: UserRole[];
  variant: LayoutNavigationVariant;
}

const BASE_NAVIGATION_ITEMS: LayoutNavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: Squares2X2Icon,
    roles: ['creator'],
    variant: 'sidebar',
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    icon: Bars3BottomLeftIcon,
    roles: ['creator'],
    variant: 'sidebar',
  },
  {
    id: 'orders-creator',
    label: 'Orders',
    href: '/orders',
    icon: InboxStackIcon,
    roles: ['creator'],
    variant: 'sidebar',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    href: '/analytics',
    icon: ChartBarIcon,
    roles: ['creator'],
    variant: 'sidebar',
  },
  {
    id: 'profile',
    label: 'Profile',
    href: '/profile',
    icon: UserCircleIcon,
    roles: ['creator', 'fan'],
    variant: 'sidebar',
  },
  {
    id: 'discover',
    label: 'Discover',
    href: '/discover',
    icon: HomeModernIcon,
    roles: ['fan'],
    variant: 'sidebar',
  },
  {
    id: 'favorites',
    label: 'Favorites',
    href: '/favorites',
    icon: HeartIcon,
    roles: ['fan'],
    variant: 'sidebar',
  },
  {
    id: 'orders-fan',
    label: 'My Orders',
    href: '/orders/fan',
    icon: InboxStackIcon,
    roles: ['fan'],
    variant: 'sidebar',
  },
  // Bottom tab definitions
  {
    id: 'tab-discover',
    label: '首页',
    href: '/discover',
    icon: HomeModernIcon,
    roles: ['fan'],
    variant: 'tab',
  },
  {
    id: 'tab-dashboard',
    label: '创作',
    href: '/dashboard',
    icon: Squares2X2Icon,
    roles: ['creator'],
    variant: 'tab',
  },
  {
    id: 'tab-favorites',
    label: '关注',
    href: '/favorites',
    icon: HeartIcon,
    roles: ['fan'],
    variant: 'tab',
  },
  {
    id: 'tab-orders',
    label: '订单',
    href: '/orders/fan',
    icon: InboxStackIcon,
    roles: ['fan'],
    variant: 'tab',
  },
  {
    id: 'tab-profile',
    label: '我的',
    href: '/profile',
    icon: UserCircleIcon,
    roles: ['creator', 'fan'],
    variant: 'tab',
  },
];

/**
 * Helper to merge navigation items for multiple roles while preserving display order.
 */
function mergeNavigationItems(
  items: LayoutNavigationItem[],
  roles: UserRole[],
): LayoutNavigationItem[] {
  const seen = new Set<string>();
  const ordered: LayoutNavigationItem[] = [];

  items.forEach((item) => {
    const matchesRole = item.roles.some((role) => roles.includes(role));
    if (!matchesRole) {
      return;
    }
    if (seen.has(item.href)) {
      return;
    }
    seen.add(item.href);
    ordered.push(item);
  });

  return ordered;
}

export function getNavigationItems(
  roles: UserRole[],
  variant: LayoutNavigationVariant,
): LayoutNavigationItem[] {
  return mergeNavigationItems(
    BASE_NAVIGATION_ITEMS.filter((item) => item.variant === variant),
    roles,
  );
}

export const SIDEBAR_NAVIGATION_ITEMS = BASE_NAVIGATION_ITEMS.filter(
  (item) => item.variant === 'sidebar',
);

export const TAB_NAVIGATION_ITEMS = BASE_NAVIGATION_ITEMS.filter((item) => item.variant === 'tab');
