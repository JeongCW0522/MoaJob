import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionExpiredModal } from '@/shared/components/Modal/SessionExpiredModal';
import { useSessionExpiredStore } from '@/shared/components/Modal/sessionExpiredStore';
import { axiosInstance } from '@/shared/lib/api';

// Vitest 는 SVG 를 컴포넌트가 아니라 파일 주소로 불러온다.
vi.mock('@/assets', () => ({ MascotSleepyIcon: () => null }));

const getHttpError = (status: number, config = {} as InternalAxiosRequestConfig) =>
  new AxiosError('fail', undefined, config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data: null,
  });

// 요청은 401 로 실패하고, 이어지는 토큰 재발급은 refreshStatus 로 실패한다.
const requestWithRefreshStatus = async (refreshStatus: number) => {
  vi.spyOn(axios, 'post').mockRejectedValue(getHttpError(refreshStatus));
  await act(async () => {
    await axiosInstance
      .get('/me', { adapter: (config) => Promise.reject(getHttpError(401, config)) })
      .catch(() => {});
  });
};

describe('SessionExpiredModal', () => {
  const replace = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('location', { replace });
    localStorage.setItem('accessToken', 'old-token');
    render(<SessionExpiredModal />);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    replace.mockClear();
    localStorage.clear();
    act(() => useSessionExpiredStore.setState({ isExpired: false }));
  });

  it('재발급이 401 이면 모달을 띄우고, 다시 로그인을 누르면 토큰을 지우고 이동한다', async () => {
    await requestWithRefreshStatus(401);
    // 재시도한 요청이 또 실패해도 모달이 남아 있어야 한다.
    await requestWithRefreshStatus(401);
    expect(replace).not.toHaveBeenCalled();

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: '다시 로그인' }));

    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(replace).toHaveBeenCalledWith('/login');
  });

  it('토큰이 없었으면 모달 없이 로그인 화면으로 보낸다', async () => {
    localStorage.clear();
    await requestWithRefreshStatus(401);

    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(replace).toHaveBeenCalledWith('/login');
  });

  it('서버 오류로 재발급에 실패하면 로그인 상태를 그대로 둔다', async () => {
    await requestWithRefreshStatus(500);

    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(localStorage.getItem('accessToken')).toBe('old-token');
    expect(replace).not.toHaveBeenCalled();
  });
});
