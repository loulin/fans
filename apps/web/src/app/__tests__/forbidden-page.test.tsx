import { render, screen } from '@testing-library/react';
import ForbiddenPage from '../403/page';

describe('ForbiddenPage', () => {
  it('renders helpful actions', () => {
    render(<ForbiddenPage />);
    expect(screen.getByText('权限不足')).toBeInTheDocument();
    expect(screen.getByText('返回仪表板')).toBeInTheDocument();
  });
});
