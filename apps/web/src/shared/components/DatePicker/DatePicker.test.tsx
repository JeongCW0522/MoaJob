import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from './DatePicker';

describe('DatePicker', () => {
  it('고른 날짜를 시간 없이 요일과 함께 보여 준다', () => {
    render(
      <DatePicker
        label='마감일'
        value={new Date(2026, 11, 6)}
        onChange={vi.fn()}
        placeholder='날짜를 선택해주세요'
      />,
    );

    expect(screen.getByRole('button', { name: '마감일' })).toHaveTextContent('2026.12.06 (일)');
  });

  it('날짜가 없으면 placeholder 를 보여 준다', () => {
    render(<DatePicker label='마감일' onChange={vi.fn()} placeholder='날짜를 선택해주세요' />);

    expect(screen.getByRole('button', { name: '마감일' })).toHaveTextContent('날짜를 선택해주세요');
  });
});
