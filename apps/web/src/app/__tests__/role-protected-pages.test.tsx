import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';

import ProjectsPage from '../projects/page';
import AnalyticsPage from '../analytics/page';
import DiscoverPage from '../discover/page';
import FavoritesPage from '../favorites/page';
import OrdersPage from '../orders/page';
import ProfilePage from '../profile/page';
import DashboardPage from '../dashboard/page';

jest.mock('@/components/layout/Navigation', () => ({
  Navigation: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid='navigation'>{children}</div>
  ),
}));

const replace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}));

jest.mock('@/lib/hooks/useUser', () => ({
  useUser: jest.fn(),
}));

const { useUser } = jest.requireMock('@/lib/hooks/useUser');
const mockUseUser = useUser as jest.MockedFunction<typeof useUser>;

const baseState = {
  loading: false,
  error: null,
  logout: jest.fn().mockResolvedValue(undefined),
  refresh: jest.fn(),
  roles: [],
  hasRole: (role: string) => false,
  sessionNotice: false,
  acknowledgeSessionNotice: jest.fn(),
};

describe('Role protected pages', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('redirects non-creators from Projects page', async () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      user: { id: 1 },
      hasRole: (role: string) => role === 'fan',
      roles: ['fan'],
    });

    render(<ProjectsPage />);

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith('/403');
    });
  });

  it('renders creator dashboard content when authorized', async () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      user: { id: 2, profile: { displayName: 'Creator' } },
      hasRole: (role: string) => role === 'creator' || role === 'admin',
      roles: ['creator'],
    });

    render(<ProjectsPage />);

    expect(await screen.findByText('项目控制中心')).toBeInTheDocument();
    expect(screen.getByTestId('navigation')).toBeInTheDocument();
  });

  it('blocks analytics page for non creators', async () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      user: { id: 3 },
      hasRole: (role: string) => role === 'fan',
      roles: ['fan'],
    });

    render(<AnalyticsPage />);

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith('/403');
    });
  });

  it('allows fan access to discover and favorites pages', () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      user: { id: 4 },
      hasRole: (role: string) => role === 'fan',
      roles: ['fan'],
    });

    render(<DiscoverPage />);
    expect(screen.getByText('发现创作者')).toBeInTheDocument();

    render(<FavoritesPage />);
    expect(screen.getByText('我的关注')).toBeInTheDocument();
  });

  it('shows order center for creators and fans', () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      user: { id: 5 },
      hasRole: (role: string) => role === 'creator' || role === 'fan',
      roles: ['creator', 'fan'],
    });

    render(<OrdersPage />);
    expect(screen.getByText('订单中心')).toBeInTheDocument();
  });

  it('renders profile page while loading user information', () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      loading: true,
      user: null,
      roles: [],
    });

    render(<ProfilePage />);
    expect(screen.getByText('正在加载资料...')).toBeInTheDocument();
  });

  it('shows creator dashboard shortcuts when role includes creator', async () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      user: { id: 6, profile: { displayName: '创作者' } },
      roles: ['creator', 'fan'],
      hasRole: (role: string) => role === 'creator' || role === 'fan',
      error: null,
      loading: false,
      refresh: jest.fn(),
    });

    render(<DashboardPage />);

    expect(await screen.findByText('创作者工作台')).toBeInTheDocument();
    expect(screen.getByText('发布新项目')).toBeInTheDocument();
  });

  it('shows upgrade callout when user is fan only', async () => {
    mockUseUser.mockReturnValue({
      ...baseState,
      user: { id: 7, profile: { displayName: '粉丝用户' } },
      roles: ['fan'],
      hasRole: (role: string) => role === 'fan',
      error: null,
      loading: false,
      refresh: jest.fn(),
    });

    render(<DashboardPage />);

    expect(await screen.findByText('个人控制中心')).toBeInTheDocument();
    expect(screen.getByText('想要发布项目？申请创作者身份')).toBeInTheDocument();
  });
});
