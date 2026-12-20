import { Component, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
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
  });

  it('공고를 처음부터 불러오지 못하면 빈 목록 대신 에러 화면으로 넘긴다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(axiosInstance, 'get').mockRejectedValue(new Error('500'));
    renderDashboard();

    expect(await screen.findByText('500 화면')).toBeInTheDocument();
  });

  it('다시 불러오기만 실패하면 보던 화면을 그대로 둔다', async () => {
    const get = vi
      .spyOn(axiosInstance, 'get')
      .mockImplementation(async (url) => ({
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
});
