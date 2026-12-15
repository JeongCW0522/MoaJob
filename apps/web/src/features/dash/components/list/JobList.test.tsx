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
