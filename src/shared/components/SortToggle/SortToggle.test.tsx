import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SortToggle } from './SortToggle';

describe('SortToggle', () => {
  it('선택한 항목을 표시하고, 다른 항목을 누르면 그 값으로 바꾼다', async () => {
    const handleChange = vi.fn();
    const options = [
      { label: '최신순', value: 'latest' },
      { label: '마감 임박순', value: 'deadline' },
    ];
    render(<SortToggle options={options} value='latest' onChange={handleChange} />);

    expect(screen.getByRole('button', { name: '최신순' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: '마감 임박순' }));
    expect(handleChange).toHaveBeenCalledWith('deadline');
  });
});
