import {
  fireEvent, render, screen, waitFor,
} from '@testing-library/react';
import RegisterPage from '../register/page';

const push = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  push.mockReset();
  jest.useFakeTimers();
  (global as any).fetch = jest.fn();
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

describe('RegisterPage', () => {
  it('submits creator registration and shows success message', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ userId: 101 }),
    });

    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText('邮箱'), { target: { value: 'creator@example.com' } });
    fireEvent.change(screen.getByLabelText('设置密码'), { target: { value: 'Passw0rd!' } });
    fireEvent.change(screen.getByLabelText('确认密码'), { target: { value: 'Passw0rd!' } });
    fireEvent.change(screen.getByLabelText('显示名称'), { target: { value: '创作者A' } });
    fireEvent.click(screen.getByText('我是创作者'));
    fireEvent.click(screen.getByRole('checkbox'));

    const submitButton = screen.getByRole('button', { name: '立即注册' });
    fireEvent.submit(submitButton.closest('form') as HTMLFormElement);

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(
      await screen.findByRole('heading', { name: /注册成功，创作者身份待审核/ }),
    ).toBeInTheDocument();
    jest.advanceTimersByTime(3000);

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/login');
    });
  });

  it('renders error message when API request fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: '注册失败，请稍后再试' }),
    });

    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText('邮箱'), { target: { value: 'fan@example.com' } });
    fireEvent.change(screen.getByLabelText('设置密码'), { target: { value: 'Passw0rd!' } });
    fireEvent.change(screen.getByLabelText('确认密码'), { target: { value: 'Passw0rd!' } });
    fireEvent.change(screen.getByLabelText('显示名称'), { target: { value: '粉丝B' } });
    fireEvent.click(screen.getByRole('checkbox'));

    const submitButton = screen.getByRole('button', { name: '立即注册' });
    fireEvent.submit(submitButton.closest('form') as HTMLFormElement);

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(await screen.findByText(/注册失败，请稍后再试/)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
