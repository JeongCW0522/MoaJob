import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SortToggle } from './SortToggle';

describe('SortToggle', () => {
  it('선택한 항목을 표시하고, 다른 항목을 누르면 그 값으로 바꾼다', async () => {
    const handleChange = vi.fn();
    render(<SortToggle value='default' onChange={handleChange} />);

    expect(screen.getByRole('button', { name: '기본순' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: '마감 임박순' }));
    expect(handleChange).toHaveBeenCalledWith('deadline');
  });
});
