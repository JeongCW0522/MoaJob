import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { getPageNumbers } from './getPageNumbers';
import { Pagination } from './Pagination';

describe('getPageNumbers', () => {
  it('현재 페이지를 가운데에 두고 5개를 보여 준다', () => {
    expect(getPageNumbers(6, 12)).toEqual([4, 5, 6, 7, 8]);
  });

  it('앞뒤 끝에서는 범위를 넘지 않는다', () => {
    expect(getPageNumbers(1, 12)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageNumbers(12, 12)).toEqual([8, 9, 10, 11, 12]);
  });

  it('전체 페이지가 5개보다 적으면 전부 보여 준다', () => {
    expect(getPageNumbers(2, 3)).toEqual([1, 2, 3]);
  });
});

describe('Pagination', () => {
  it('첫 페이지에서는 이전 버튼이 비활성이고, 번호를 누르면 그 페이지로 바꾼다', async () => {
    const handlePageChange = vi.fn();
    render(<Pagination page={1} totalPages={12} onPageChange={handlePageChange} />);

    expect(screen.getByRole('button', { name: '이전 페이지' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');

    await userEvent.click(screen.getByRole('button', { name: '3' }));
    await userEvent.click(screen.getByRole('button', { name: '다음 페이지' }));
    expect(handlePageChange.mock.calls).toEqual([[3], [2]]);
  });

  it('페이지가 없으면 그리지 않는다', () => {
    const { container } = render(<Pagination page={1} totalPages={0} onPageChange={() => {}} />);

    expect(container).toBeEmptyDOMElement();
  });
});
