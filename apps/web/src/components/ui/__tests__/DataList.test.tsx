import {
  fireEvent, render, screen, within,
} from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';

import { DataList, type DataListItem } from '../DataList';

const items: DataListItem[] = [
  {
    id: '1',
    title: '项目一',
    owner: '创作者A',
    status: 'live',
    progress: 80,
    price: 199,
    target: 100,
    timeRemainingHours: 12,
    cta: 'manage',
  },
  {
    id: '2',
    title: '项目二',
    owner: '创作者B',
    status: 'draft',
    progress: 10,
    price: 99,
    target: 50,
    timeRemainingHours: 48,
    cta: 'view',
  },
];

describe('DataList component', () => {
  function mockMatchMedia({ desktop }: { desktop: boolean }) {
    window.matchMedia = jest.fn((query: string) => ({
      matches: query.includes('768px') ? desktop : false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
  }

  beforeEach(() => {
    jest.resetAllMocks();
    mockMatchMedia({ desktop: true });
  });

  it('renders table rows by default on desktop', () => {
    render(<DataList items={items} pageSize={5} persona='creator' />);

    const table = screen.getByRole('table');
    expect(within(table).getByText('项目一')).toBeInTheDocument();
    expect(within(table).getByText('创作者B')).toBeInTheDocument();
    expect(screen.queryByTestId('datalist-card-list')).toBeNull();
  });

  it('shows card layout automatically on mobile', () => {
    mockMatchMedia({ desktop: false });

    render(<DataList items={items} pageSize={5} persona='fan' />);

    const cardList = screen.getByTestId('datalist-card-list');
    expect(within(cardList).getByText('项目一')).toBeInTheDocument();
    expect(screen.queryByTestId('datalist-table')).not.toBeInTheDocument();
  });

  it('renders persona specific empty states and overrides', () => {
    mockMatchMedia({ desktop: true });

    const { rerender } = render(<DataList items={[]} persona='creator' />);
    expect(screen.getByText('暂无项目，去创建第一个吧')).toBeInTheDocument();

    rerender(
      <DataList
        items={[]}
        emptyMessageOverride={{ title: '自定义文案', description: '请稍候再试' }}
      />,
    );

    expect(screen.getByText('自定义文案')).toBeInTheDocument();
    expect(screen.getByText('请稍候再试')).toBeInTheDocument();
  });

  it('emits view change and sort callbacks', () => {
    const onViewModeChange = jest.fn();
    const onSortChange = jest.fn();

    render(
      <DataList
        items={items}
        pageSize={5}
        persona='creator'
        onViewModeChange={onViewModeChange}
        onSortChange={onSortChange}
      />,
    );

    fireEvent.click(screen.getByText('卡片模式'));
    expect(onViewModeChange).toHaveBeenCalledWith('card');

    const cardList = screen.getByTestId('datalist-card-list');
    expect(within(cardList).getByText('项目二')).toBeInTheDocument();

    fireEvent.click(screen.getByText('按截止时间'));
    expect(onSortChange).toHaveBeenCalledWith('timeRemaining');
  });

  it('emits pagination callback', () => {
    const onPaginationChange = jest.fn();
    render(
      <DataList
        items={Array.from({ length: 12 }, (_, index) => ({
          ...items[0],
          id: `row-${index}`,
          title: `项目-${index}`,
        }))}
        pageSize={5}
        persona='creator'
        onPaginationChange={onPaginationChange}
      />,
    );

    fireEvent.click(screen.getByText('下一页'));
    expect(onPaginationChange).toHaveBeenCalledWith(2, 5);
  });

  it('formats time remaining variants', () => {
    render(
      <DataList
        items={[
          { ...items[0], id: 'near', timeRemainingHours: 0.5 },
          {
            ...items[0],
            id: 'done',
            timeRemainingHours: -1,
            timeRemainingLabel: undefined,
          },
        ]}
        pageSize={5}
      />,
    );

    const table = screen.getByRole('table');
    expect(within(table).getByText('不足 1 小时')).toBeInTheDocument();
    expect(within(table).getByText('已结束')).toBeInTheDocument();
  });

  it('shows loading skeleton when loading is true', () => {
    const { container } = render(<DataList items={items} loading />);
    expect(container.querySelector('.animate-pulse')).not.toBeNull();
  });

  it('supports progress sort direction configuration', () => {
    render(
      <DataList
        items={[
          {
            ...items[0],
            id: 'low',
            title: '进度低',
            progress: 10,
          },
          {
            ...items[0],
            id: 'high',
            title: '进度高',
            progress: 90,
          },
        ]}
        sortKey='progress'
        sortDirection='asc'
      />,
    );

    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row');
    expect(rows[1]).toHaveTextContent('进度低');
  });
});
