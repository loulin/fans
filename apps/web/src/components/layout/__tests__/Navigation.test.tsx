import { render, screen, fireEvent } from '@testing-library/react';
import { Navigation } from '../Navigation';

describe('Navigation component', () => {
  const noopAsync = jest.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders merged navigation for multi-role users without duplicates', () => {
    render(
      <Navigation
        userDisplayName='测试用户'
        onLogout={noopAsync}
        roles={['creator', 'fan']}
        sessionNotice={false}
      />,
    );

    expect(screen.getByText('欢迎，测试用户')).toBeInTheDocument();
    expect(screen.getAllByText('仪表板').length).toBeGreaterThan(0);
    expect(screen.getAllByText('项目').length).toBeGreaterThan(0);
    expect(screen.getAllByText('发现').length).toBeGreaterThan(0);
    expect(screen.getAllByText('订单')).toHaveLength(2);
  });

  it('exposes quick support entry when role includes fan', () => {
    render(
      <Navigation
        userDisplayName='粉丝用户'
        onLogout={noopAsync}
        roles={['fan']}
        sessionNotice={false}
      />,
    );

    expect(screen.getByText('快速支持')).toBeInTheDocument();
    expect(screen.getByText('💡 快速支持：一键为喜爱的创作者打 call')).toBeInTheDocument();
  });

  it('hides quick support when fan role absent', () => {
    render(<Navigation onLogout={noopAsync} roles={['creator']} sessionNotice={false} />);

    expect(screen.queryAllByText('快速支持').length).toBe(0);
  });

  it('notifies when session rotates and allows acknowledgement', () => {
    const onDismiss = jest.fn();

    render(
      <Navigation
        onLogout={noopAsync}
        roles={['fan']}
        sessionNotice
        onSessionNoticeDismiss={onDismiss}
      />,
    );

    expect(screen.getByText('角色权限已更新，请刷新导航以获取最新体验。')).toBeInTheDocument();
    fireEvent.click(screen.getByText('我已知晓'));
    expect(onDismiss).toHaveBeenCalled();
  });
});
