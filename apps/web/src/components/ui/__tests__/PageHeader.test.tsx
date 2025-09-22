import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import { PageHeader } from '../PageHeader';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, ...props }: any) => <a {...props}>{children}</a>,
}));

describe('PageHeader component', () => {
  it('renders title, description, and actions', () => {
    render(
      <PageHeader
        title='示例页头'
        description='简单描述'
        backHref='/'
        backLabel='返回首页'
        actions={<button type='button'>操作</button>}
      />,
    );

    expect(screen.getByText('示例页头')).toBeInTheDocument();
    expect(screen.getByText('简单描述')).toBeInTheDocument();
    expect(screen.getByText('操作')).toBeInTheDocument();
    expect(screen.getByLabelText('返回首页')).toBeInTheDocument();
  });

  it('renders status banner with tone styling', () => {
    render(<PageHeader title='状态测试' status={{ tone: 'warning', message: '需要注意的提示' }} />);

    expect(screen.getByText('需要注意的提示')).toBeInTheDocument();
  });

  it('invokes onBack handler when button clicked', () => {
    const onBack = jest.fn();
    render(<PageHeader title='返回测试' onBack={onBack} />);

    fireEvent.click(screen.getByLabelText('返回'));
    expect(onBack).toHaveBeenCalled();
  });
});
