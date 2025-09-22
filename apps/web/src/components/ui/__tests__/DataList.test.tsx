import { fireEvent, render, screen, within } from '@testing-library/react';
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
  it('renders table rows by default', () => {
    render(<DataList items={items} pageSize={5} persona='creator' />);

    const table = screen.getByRole('table');
    expect(within(table).getByText('项目一')).toBeInTheDocument();
    expect(within(table).getByText('创作者B')).toBeInTheDocument();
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
});
