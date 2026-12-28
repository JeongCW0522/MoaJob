import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JobInfoCard } from '@/features/job-detail/components/info/JobInfoCard';
import type { JobDetail } from '@/features/job-detail/types/jobDetail';
import { useToastStore } from '@/shared/components/Toast/toastStore';

const JOB: JobDetail = {
  id: 1,
  url: 'https://example.com',
  company: '토스',
  position: 'FE',
  source: '원티드',
  employmentType: '정규직',
  dueDate: '2026-12-16',
  appliedDate: '2026-12-10',
  isClosed: false,
  stages: { document: 'Pending', assignment: 'None', first: 'None', second: 'None', final: 'None' },
  retrospect: '',
  updatedAt: '2026-12-10T00:00:00Z',
};

describe('JobInfoCard 날짜', () => {
  const onChange = vi.fn();

  const selectDay = async (day: string, job = JOB, label = '지원 일자') => {
    render(<JobInfoCard job={job} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: label }));
    await userEvent.click(screen.getByText(day, { selector: '[role=grid] button' }));
  };

  beforeEach(() => {
    onChange.mockClear();
    useToastStore.setState({ toasts: [] });
  });

  it('마감일보다 늦으면 저장하지 않고 이전 날짜를 보여 주며 에러를 알린다', async () => {
    await selectDay('17');

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '지원 일자' })).toHaveTextContent('2026.12.10');
    expect(useToastStore.getState().toasts).toMatchObject([
      { type: 'Error', message: '지원 일자는 마감일보다 늦을 수 없어요' },
    ]);
  });

  it('마감일 당일은 저장한다', async () => {
    await selectDay('16');
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ appliedDate: '2026-12-16' });
  });

  it('상시 채용은 어느 날짜든 저장한다', async () => {
    await selectDay('17', { ...JOB, dueDate: null });
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ appliedDate: '2026-12-17' });
  });

  it('마감일을 지원 일자보다 앞으로 바꾸면 저장하지 않고 에러를 알린다', async () => {
    await selectDay('9', JOB, '마감일');

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '마감일' })).toHaveTextContent('2026.12.16');
    expect(useToastStore.getState().toasts).toMatchObject([
      { type: 'Error', message: '마감일은 지원 일자보다 빠를 수 없어요' },
    ]);
  });

  it('마감일은 지원 일자와 같은 날이면 저장한다', async () => {
    await selectDay('10', JOB, '마감일');
    expect(onChange).toHaveBeenLastCalledWith({ dueDate: '2026-12-10' });
  });

  it('지원하지 않은 공고는 마감일을 자유롭게 바꾼다', async () => {
    await selectDay('9', { ...JOB, appliedDate: null }, '마감일');
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ dueDate: '2026-12-09' });
  });

  it('마감일을 상시 채용으로 바꾸고, 체크를 풀면 이전 날짜로 되돌린다', async () => {
    const { rerender } = render(<JobInfoCard job={JOB} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: '마감일' }));
    await userEvent.click(screen.getByRole('checkbox', { name: '마감일 없음 (상시 채용)' }));
    expect(onChange).toHaveBeenLastCalledWith({ dueDate: null });

    rerender(<JobInfoCard job={{ ...JOB, dueDate: null }} onChange={onChange} />);
    expect(screen.getByRole('checkbox')).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenLastCalledWith({ dueDate: '2026-12-16' });
  });

  it('상시 채용에서 날짜를 고르면 그 날짜로 저장한다', async () => {
    const today = new Date();
    await selectDay('15', { ...JOB, dueDate: null, appliedDate: null }, '마감일');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      dueDate: `${today.getFullYear()}-${month}-15`,
    });
  });

  it('고른 마감일을 다시 눌러도 상시 채용으로 바뀌지 않는다', async () => {
    await selectDay('16', JOB, '마감일');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('지원 일자 달력에는 상시 채용 체크가 없다', async () => {
    render(<JobInfoCard job={JOB} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: '지원 일자' }));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});
