import { Component, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MypageContainer } from '@/features/mypage/components/MypageContainer';
import { useToastStore } from '@/shared/components/Toast/toastStore';
import { CONTACT_EMAIL } from '@/shared/constants/site';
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

const mockGet = (settings = { notifyDeadline: true, notifyClosed: false }) =>
  vi
    .spyOn(axiosInstance, 'get')
    .mockImplementation(async (url) =>
      url === '/me' ? PROFILE_RESPONSE : { data: { data: { ...settings } } },
    );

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
    const get = mockGet();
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
    mockGet();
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

  it('문의하기를 누르면 이메일 주소를 복사하고, 실패하면 알려 준다', async () => {
    const user = userEvent.setup();
    mockGet();
    renderMypage();
    const contact = screen.getByRole('button', { name: /문의하기/ });

    await user.click(contact);
    expect(await navigator.clipboard.readText()).toBe(CONTACT_EMAIL);
    expect(useToastStore.getState().toasts).toContainEqual(
      expect.objectContaining({ type: 'Success', message: '이메일 주소를 복사했어요' }),
    );

    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await user.click(contact);
    expect(useToastStore.getState().toasts).toContainEqual(
      expect.objectContaining({ type: 'Error', message: '이메일 주소를 복사하지 못했어요' }),
    );
  });

  it('알림 스위치는 서버 값을 보여 주고, 누르면 그 설정만 저장한다', async () => {
    const settings = { notifyDeadline: true, notifyClosed: false };
    mockGet(settings);
    const patch = vi.spyOn(axiosInstance, 'patch').mockImplementation(async (_url, body) => {
      Object.assign(settings, body);
      return { data: { data: settings } };
    });
    renderMypage();

    const deadline = await screen.findByRole('switch', { name: '마감 하루 전 알림' });
    expect(deadline).toBeChecked();
    expect(screen.getByRole('switch', { name: '마감 처리 알림' })).not.toBeChecked();

    await userEvent.click(deadline);

    await waitFor(() => expect(deadline).toBeEnabled());
    expect(deadline).not.toBeChecked();
    expect(patch).toHaveBeenCalledExactlyOnceWith('/me/notification-settings', {
      notifyDeadline: false,
    });
  });

  it('알림 설정 저장에 실패하면 이전 값으로 돌리고 토스트를 띄운다', async () => {
    mockGet();
    let rejectPatch = (_error: Error) => {};
    vi.spyOn(axiosInstance, 'patch').mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectPatch = reject;
      }),
    );
    renderMypage();

    const deadline = await screen.findByRole('switch', { name: '마감 하루 전 알림' });
    await userEvent.click(deadline);
    // 저장 중에는 누른 값을 먼저 보여 주고 다시 누르지 못하게 한다.
    await waitFor(() => expect(deadline).toBeDisabled());
    expect(deadline).not.toBeChecked();

    rejectPatch(new Error('network'));
    await waitFor(() => expect(deadline).toBeEnabled());
    expect(deadline).toBeChecked();
    expect(useToastStore.getState().toasts).toContainEqual(
      expect.objectContaining({
        type: 'Error',
        message: '알림 설정을 바꾸지 못했어요. 다시 시도해주세요.',
      }),
    );
  });
});
