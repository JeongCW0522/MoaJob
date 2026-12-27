import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { JobList } from '@/features/dash/components/list/JobList';
import type { Job } from '@/shared/types/job';

const JOB: Job = {
  id: 1,
  company: '토스',
  position: 'FE',
  source: '원티드',
  employmentType: '정규직',
  dueDate: '2026-12-15',
  dday: -1,
  status: 'closed',
  isClosed: true,
  url: 'https://example.com',
  createdAt: '2026-12-01',
  appliedDate: null,
};

it('지원한 공고는 마감돼도 상태 배지에 지원 상태를 보여 준다', () => {
  render(
    <JobList
      jobs={[JOB, { ...JOB, id: 2, status: 'applied' }, { ...JOB, id: 3, status: 'document' }]}
      isSortable
      onReorder={vi.fn()}
      onDelete={vi.fn()}
    />,
  );
  const [notApplied, applied, passed] = screen.getAllByRole('listitem');

  // 마감일 옆 배지와 상태 배지
  expect(within(notApplied).getAllByText('마감')).toHaveLength(2);
  expect(within(applied).getByText('지원 완료')).toBeInTheDocument();
  expect(within(passed).getByText('서류 합격')).toBeInTheDocument();
  // 지원하지 않고 마감된 공고만 흐리게 보인다.
  expect(within(notApplied).getByRole('link', { name: 'FE' })).toHaveClass('text-neutral-disabled');
  expect(within(applied).getByRole('link', { name: 'FE' })).toHaveClass('text-neutral-default');
});

it('상시 채용은 배지 없이 글자만, 마감일이 있으면 날짜 옆에 배지를 보여 준다', () => {
  render(
    <JobList
      jobs={[
        { ...JOB, dueDate: null, dday: null, status: 'planned' },
        { ...JOB, id: 2, dday: 1, status: 'planned' },
      ]}
      isSortable
      onReorder={vi.fn()}
      onDelete={vi.fn()}
    />,
  );
  const [alwaysOpen, dated] = screen.getAllByRole('listitem');

  expect(within(alwaysOpen).getAllByText(/상시/)).toHaveLength(1);
  expect(within(alwaysOpen).getByText('상시 채용')).toHaveClass('typo-caption-regular');
  expect(within(dated).getByText('2026-12-15')).toBeInTheDocument();
  expect(within(dated).getByText('D-1')).toBeInTheDocument();
});
