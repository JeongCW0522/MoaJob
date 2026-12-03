import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NotificationBell } from './NotificationBell';

describe('NotificationBell', () => {
  it('읽지 않은 알림이 없으면 숫자를 그리지 않는다', () => {
    render(<NotificationBell />);

    expect(screen.getByRole('button', { name: '알림' })).toHaveTextContent('');
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('9개까지는 숫자, 10개부터는 9+ 로 보여 준다', () => {
    const { rerender } = render(<NotificationBell count={3} />);
    expect(screen.getByRole('button', { name: '알림 3개' })).toHaveTextContent('3');

    rerender(<NotificationBell count={12} />);
    expect(screen.getByRole('button', { name: '알림 12개' })).toHaveTextContent('9+');
  });
});
