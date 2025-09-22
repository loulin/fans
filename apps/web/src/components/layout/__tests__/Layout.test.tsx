import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { Layout } from '../Layout';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, ...props }: any) => <a {...props}>{children}</a>,
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

jest.mock('@/lib/hooks/useUser', () => ({
  useUser: jest.fn(),
}));

const { useUser } = jest.requireMock('@/lib/hooks/useUser');

function mockMedia(matches: { desktop: boolean; drawer: boolean }) {
  window.matchMedia = jest.fn((query: string) => ({
    matches: query.includes('1024px')
      ? matches.desktop
      : query.includes('900px')
        ? matches.drawer
        : false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

describe('Layout component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMedia({ desktop: true, drawer: true });
    useUser.mockReturnValue({
      user: { id: 1, profile: { displayName: '测试用户' }, roles: ['creator', 'fan'] },
      roles: ['creator', 'fan'],
      logout: jest.fn(),
      loading: false,
      error: null,
      sessionNotice: false,
      acknowledgeSessionNotice: jest.fn(),
    });
  });

  it('renders sidebar navigation items for creator and fan roles', () => {
    render(
      <Layout>
        <div>内容区域</div>
      </Layout>,
    );

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Discover')).toBeInTheDocument();
    expect(screen.getByText('内容区域')).toBeInTheDocument();
  });

  it('renders mobile tab bar when viewport is mobile', () => {
    mockMedia({ desktop: false, drawer: false });
    render(
      <Layout>
        <div />
      </Layout>,
    );

    expect(screen.getByText('首页')).toBeInTheDocument();
    expect(screen.getByText('我的')).toBeInTheDocument();
  });

  it('shows session notice banner and allows acknowledgement', () => {
    const acknowledgeSessionNotice = jest.fn();
    useUser.mockReturnValue({
      user: { id: 1, profile: { displayName: '测试用户' }, roles: ['fan'] },
      roles: ['fan'],
      logout: jest.fn(),
      loading: false,
      error: null,
      sessionNotice: true,
      acknowledgeSessionNotice,
    });

    render(
      <Layout>
        <div />
      </Layout>,
    );

    expect(screen.getByText('角色权限已更新，请刷新导航以获取最新体验。')).toBeInTheDocument();
    fireEvent.click(screen.getByText('我已知晓'));
    expect(acknowledgeSessionNotice).toHaveBeenCalled();
  });

  it('invokes logout handler when clicking exit button', () => {
    const logout = jest.fn();
    useUser.mockReturnValue({
      user: { id: 1, profile: { displayName: '测试用户' }, roles: ['creator'] },
      roles: ['creator'],
      logout,
      loading: false,
      error: null,
      sessionNotice: false,
      acknowledgeSessionNotice: jest.fn(),
    });

    render(
      <Layout>
        <div />
      </Layout>,
    );

    fireEvent.click(screen.getByText('安全退出'));
    expect(logout).toHaveBeenCalled();
  });
});
