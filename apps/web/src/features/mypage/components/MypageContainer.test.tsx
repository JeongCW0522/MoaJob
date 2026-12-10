import { Component, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MypageContainer } from '@/features/mypage/components/MypageContainer';
import { axiosInstance } from '@/shared/lib/api';

// Vitest 는 svgr 를 거치지 않아 SVG 를 컴포넌트로 못 그린다.
vi.mock('@/assets', () => ({ MypageAccountDeco: () => null }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { hasError: false };
  static getDerivedStateFromError = () => ({ hasError: true });
  render() {
    return this.state.hasError ? '500 화면' : this.props.children;
  }
}

const renderMypage = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ErrorBoundary>
        <MypageContainer />
      </ErrorBoundary>
    </QueryClientProvider>,
  );

describe('MypageContainer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('불러오는 동안 스켈레톤을 보여 주고, 받은 내 정보를 계정 카드에 보여 준다', async () => {
    const get = vi.spyOn(axiosInstance, 'get').mockResolvedValue({
      data: {
        data: {
          name: '홍길동',
          email: 'hong@example.com',
          provider: 'kakao',
          joinedAt: '2026-12-09',
          jobCount: 3,
          questionCount: 7,
        },
      },
    });
    renderMypage();

    expect(screen.getByLabelText('계정 정보')).toHaveAttribute('aria-busy', 'true');
    expect(await screen.findByRole('heading', { name: '홍길동' })).toBeInTheDocument();
    expect(screen.getByText(/가입일 2026\.12\.09 · 등록한 공고 3개/)).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith('/me');
  });

  it('불러오지 못하면 에러 화면으로 넘긴다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(axiosInstance, 'get').mockRejectedValue(new Error('500'));
    renderMypage();

    expect(await screen.findByText('500 화면')).toBeInTheDocument();
  });
});
