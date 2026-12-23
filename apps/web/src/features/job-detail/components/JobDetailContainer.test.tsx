import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JobDetailContainer } from '@/features/job-detail/components/JobDetailContainer';
import type { JobDetail } from '@/features/job-detail/types/jobDetail';
import { axiosInstance } from '@/shared/lib/api';

// Vitest 는 svgr 를 거치지 않아 SVG 를 컴포넌트로 못 그린다.
vi.mock('@/assets', () => ({ JobDetailDeco: () => null, MascotHappyIcon: () => null }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), notFound: vi.fn() }));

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

describe('JobDetailContainer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['공고', ['job', 1]],
    ['질문', ['job-questions', 1]],
  ])('%s 다시 불러오기만 실패하면 작성 중인 질문을 그대로 둔다', async (_, queryKey) => {
    const get = vi
      .spyOn(axiosInstance, 'get')
      .mockImplementation(async (url) => ({ data: { data: url === '/jobs/1' ? JOB : [] } }));
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, retryDelay: 0 } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <JobDetailContainer jobId={1} />
      </QueryClientProvider>,
    );
    await userEvent.click(await screen.findByRole('button', { name: '질문 추가' }));
    await userEvent.type(screen.getByRole('textbox', { name: '질문' }), '작성 중');

    get.mockRejectedValue(new Error('500'));
    await queryClient.invalidateQueries({ queryKey });

    await waitFor(() => expect(queryClient.getQueryState(queryKey)?.status).toBe('error'));
    expect(screen.getByRole('textbox', { name: '질문' })).toHaveValue('작성 중');
  });
});
