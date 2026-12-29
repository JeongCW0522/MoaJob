import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from './Switch';

describe('Switch', () => {
  it('누르면 반대 값으로 바꾸고, 비활성이면 바꾸지 않는다', async () => {
    const handleChange = vi.fn();
    const { rerender } = render(
      <Switch aria-label='알림' checked onCheckedChange={handleChange} />,
    );

    await userEvent.click(screen.getByRole('switch', { name: '알림' }));
    expect(handleChange).toHaveBeenCalledWith(false);

    rerender(<Switch aria-label='알림' checked disabled onCheckedChange={handleChange} />);
    await userEvent.click(screen.getByRole('switch', { name: '알림' }));
    expect(handleChange).toHaveBeenCalledTimes(1);
  });
});
