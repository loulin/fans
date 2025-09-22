import { render, screen } from '@testing-library/react';
import React from 'react';

import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '../Card';

describe('Card component', () => {
  it('renders header and content slots', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>演示标题</CardTitle>
          <CardDescription>简单描述</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Card 内容</p>
        </CardContent>
      </Card>,
    );

    expect(screen.getByText('演示标题')).toBeInTheDocument();
    expect(screen.getByText('Card 内容')).toBeInTheDocument();
  });

  it('shows loading skeleton when loading is true', () => {
    const { container } = render(<Card loading>loading state</Card>);

    expect(screen.queryByText('loading state')).not.toBeInTheDocument();
    expect(container.querySelector('.animate-pulse')).not.toBeNull();
  });

  it('renders empty state when provided and children are absent', () => {
    render(<Card emptyState={{ title: '暂无数据', description: '稍后再试' }}>{null}</Card>);

    expect(screen.getByText('暂无数据')).toBeInTheDocument();
    expect(screen.getByText('稍后再试')).toBeInTheDocument();
  });
});
