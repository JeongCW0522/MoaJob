import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { JobTimeline } from '@/features/dash/components/timeline/JobTimeline';
import type { Job } from '@/shared/types/job';

const today = new Date(2026, 11, 7);

const createJob = (id: number, status: Job['status']): Job => ({
  id,
  company: `회사${id}`,
  position: 'FE',
  source: '원티드',
  employmentType: '정규직',
  dueDate: null,
  dday: id,
  status,
  isClosed: false,
  url: '',
  createdAt: '2026-12-03',
  appliedDate: null,
});

describe('JobTimeline', () => {
  it('지원 전 공고를 6줄까지만 보여 주고, 나머지는 더 보기로 펼친다', async () => {
    const jobs = [
      createJob(1, 'applied'),
      ...[2, 3, 4, 5, 6, 7, 8].map((id) => createJob(id, 'planned')),
    ];
    render(<JobTimeline jobs={jobs} today={today} />);

    expect(screen.getAllByRole('link')).toHaveLength(6);
    expect(screen.getByText('마감일이 가까운 항목을 먼저 보여드려요.')).toBeInTheDocument();
    expect(screen.queryByText('회사1 · FE')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '1개 더 보기' }));
    expect(screen.getAllByRole('link')).toHaveLength(7);
    expect(screen.queryByText(/먼저 보여드려요/)).not.toBeInTheDocument();
    expect(screen.queryByText('회사1 · FE')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '접기' }));
    expect(screen.getAllByRole('link')).toHaveLength(6);
  });

  it('모두 지원했으면 지원할 공고가 없다고 알린다', () => {
    render(<JobTimeline jobs={[createJob(1, 'applied')]} today={today} />);

    expect(screen.getByText('이 기간에 지원할 공고가 없어요')).toBeInTheDocument();
  });

  it('숨긴 공고가 없으면 더 보기를 두지 않는다', () => {
    render(<JobTimeline jobs={[createJob(1, 'planned')]} today={today} />);

    expect(screen.queryByRole('button', { name: /더 보기/ })).not.toBeInTheDocument();
  });
});
