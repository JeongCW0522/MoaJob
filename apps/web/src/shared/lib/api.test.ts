import axios from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { updateAccessToken } from './api';

describe('updateAccessToken', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('동시에 불려도 재발급 요청은 한 번만 보내고 토큰을 저장한다', async () => {
    const post = vi
      .spyOn(axios, 'post')
      .mockResolvedValue({ data: { data: { accessToken: 'new-token' } } });

    const [first, second] = await Promise.all([updateAccessToken(), updateAccessToken()]);

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/api/auth/refresh');
    expect(first).toBe('new-token');
    expect(second).toBe('new-token');
    expect(localStorage.getItem('accessToken')).toBe('new-token');
  });

  it('끝난 뒤에 다시 부르면 새로 요청한다', async () => {
    const post = vi
      .spyOn(axios, 'post')
      .mockResolvedValue({ data: { data: { accessToken: 'token' } } });

    await updateAccessToken();
    await updateAccessToken();

    expect(post).toHaveBeenCalledTimes(2);
  });
});
