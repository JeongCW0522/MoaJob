import { Component, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MypageContainer } from '@/features/mypage/components/MypageContainer';
import { axiosInstance } from '@/shared/lib/api';

// Vitest 는 svgr 를 거치지 않아 SVG 를 컴포넌트로 못 그린다.
vi.mock('@/assets', () => ({ MypageAccountDeco: () => null }));
const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { hasError: false };
  static getDerivedStateFromError = () => ({ hasError: true });
  render() {
    return this.state.hasError ? '500 화면' : this.props.children;
  }
}

const PROFILE_RESPONSE = {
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
};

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
    replace.mockClear();
    localStorage.clear();
  });

  it('불러오는 동안 스켈레톤을 보여 주고, 받은 내 정보를 계정 카드에 보여 준다', async () => {
    const get = vi.spyOn(axiosInstance, 'get').mockResolvedValue(PROFILE_RESPONSE);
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

  const agreeAndWithdraw = async () => {
    const user = userEvent.setup();
    localStorage.setItem('accessToken', 'token');
    localStorage.setItem('policyAgreed', 'true');
    vi.spyOn(axiosInstance, 'get').mockResolvedValue(PROFILE_RESPONSE);
    renderMypage();
    await screen.findByRole('heading', { name: '홍길동' });
    await user.click(screen.getByRole('button', { name: '회원 탈퇴' }));

    const confirm = screen.getByRole('button', { name: '탈퇴하기' });
    expect(confirm).toBeDisabled();
    await user.click(screen.getByRole('checkbox'));
    await user.click(confirm);
  };

  it('동의하고 탈퇴하면 계정을 지우고 토큰을 비운 뒤 로그인 화면으로 간다', async () => {
    const del = vi.spyOn(axiosInstance, 'delete').mockResolvedValue({});
    await agreeAndWithdraw();

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(del).toHaveBeenCalledExactlyOnceWith('/me');
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(localStorage.getItem('policyAgreed')).toBeNull();
  });

  it('탈퇴에 실패하면 토큰을 남기고 모달을 닫지 않는다', async () => {
    vi.spyOn(axiosInstance, 'delete').mockRejectedValue(new Error('network'));
    await agreeAndWithdraw();

    await waitFor(() => expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeEnabled());
    expect(localStorage.getItem('accessToken')).toBe('token');
    expect(replace).not.toHaveBeenCalled();
  });
});
