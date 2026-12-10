import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLogout } from '@/shared/hooks/useLogout';
import { axiosInstance } from '@/shared/lib/api';

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

describe('useLogout', () => {
  const replace = vi.fn();

  beforeEach(() => {
    localStorage.setItem('accessToken', 'token');
    vi.stubGlobal('location', { replace });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    replace.mockClear();
    localStorage.clear();
  });

  it('서버에서 로그아웃한 뒤 토큰을 지우고 로그인 화면으로 보낸다', async () => {
    const post = vi.spyOn(axiosInstance, 'post').mockResolvedValue({});
    const { result } = renderHook(() => useLogout(), { wrapper });
    act(() => result.current.mutate());

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(post).toHaveBeenCalledWith('/auth/logout');
    expect(localStorage.getItem('accessToken')).toBeNull();
  });

  it('실패하면 토큰을 남기고 이동하지 않는다', async () => {
    vi.spyOn(axiosInstance, 'post').mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useLogout(), { wrapper });
    act(() => result.current.mutate());

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(localStorage.getItem('accessToken')).toBe('token');
    expect(replace).not.toHaveBeenCalled();
  });
});
