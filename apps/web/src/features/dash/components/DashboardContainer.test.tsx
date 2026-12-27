import { Component, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DashboardContainer } from '@/features/dash/components/DashboardContainer';
import { axiosInstance } from '@/shared/lib/api';

// Vitest 는 svgr 를 거치지 않아 SVG 를 컴포넌트로 못 그린다.
vi.mock('@/assets', () => ({
  DashboardHeroDeco: () => null,
  MascotSearchIcon: () => null,
  MascotHappyIcon: () => null,
}));

class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { hasError: false };
  static getDerivedStateFromError = () => ({ hasError: true });
  render() {
    return this.state.hasError ? '500 화면' : this.props.children;
  }
}

const renderDashboard = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <DashboardContainer />
      </ErrorBoundary>
    </QueryClientProvider>,
  );
  return queryClient;
};

describe('DashboardContainer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('공고를 처음부터 불러오지 못하면 빈 목록 대신 에러 화면으로 넘긴다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(axiosInstance, 'get').mockRejectedValue(new Error('500'));
    renderDashboard();

    expect(await screen.findByText('500 화면')).toBeInTheDocument();
  });

  it('다시 불러오기만 실패하면 보던 화면을 그대로 둔다', async () => {
    const get = vi.spyOn(axiosInstance, 'get').mockImplementation(async (url) => ({
      data: { data: url === '/me' ? { name: '홍길동' } : [] },
    }));
    const queryClient = renderDashboard();
    const title = '홍길동님, 첫 공고를 추가해보세요';
    await screen.findByRole('heading', { name: title });

    get.mockRejectedValue(new Error('500'));
    await queryClient.invalidateQueries({ queryKey: ['jobs'] });

    await waitFor(() => expect(queryClient.getQueryState(['jobs'])?.status).toBe('error'));
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  });

  it('카드 보기로 바꿔도 같은 공고를 보여 주고, 다시 리스트로 돌아온다', async () => {
    const job = {
      id: 1,
      company: '토스',
      position: 'FE',
      source: '원티드',
      employmentType: '정규직',
      dueDate: null,
      dday: null,
      status: 'planned',
      isClosed: false,
      url: 'https://example.com',
      createdAt: '2026-12-01',
      appliedDate: null,
    };
    vi.spyOn(axiosInstance, 'get').mockImplementation(async (url) => ({
      data: { data: url === '/me' ? { name: '홍길동' } : url === '/jobs' ? [job] : [] },
    }));
    renderDashboard();

    // '회사 / 포지션' 은 리스트 보기에만 있는 머리글이다.
    expect(await screen.findByText('회사 / 포지션')).toBeInTheDocument();
    await screen.findByRole('link', { name: 'FE' });

    await userEvent.click(screen.getByRole('button', { name: '카드로 보기' }));
    expect(screen.queryByText('회사 / 포지션')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'FE' })).toHaveAttribute('href', '/jobs/1');
    expect(screen.getByRole('button', { name: '토스 공고 삭제' })).toBeInTheDocument();
    // 순서는 기본순에서만 바꿀 수 있다.
    expect(screen.getByRole('button', { name: '공고 순서 바꾸기' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '마감 임박순' }));
    expect(screen.queryByRole('button', { name: '공고 순서 바꾸기' })).not.toBeInTheDocument();
    // 새로고침해도 남도록 고른 보기 방식을 저장한다.
    expect(localStorage.getItem('jobViewMode')).toContain('card');

    await userEvent.click(screen.getByRole('button', { name: '리스트로 보기' }));
    expect(screen.getByText('회사 / 포지션')).toBeInTheDocument();
  });
});
