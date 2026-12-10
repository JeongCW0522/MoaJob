import axios, { type InternalAxiosRequestConfig } from 'axios';
import { useSessionExpiredStore } from '@/shared/components/Modal/sessionExpiredStore';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';
import type { ResponseAccessToken } from '@/shared/types/auth';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// 웹 주소의 /api 로 부르면 next.config.ts 의 rewrites 가 API 서버로 넘긴다(docs/api/README.md 주소).
const baseURL = '/api';

export const axiosInstance = axios.create({ baseURL });

let refreshPromise: Promise<string> | null = null;

// 리프레시 토큰은 한 번 쓰면 바뀌어서 동시에 두 번 부르면 서버가 재사용으로 보고 모두 무효로 한다.
// 그래서 진행 중인 재발급이 있으면 새로 부르지 않고 같이 기다린다.
export const updateAccessToken = () => {
  refreshPromise ??= axios
    .post<ResponseAccessToken>(`${baseURL}/auth/refresh`)
    .then((response) => {
      const { accessToken } = response.data.data;
      useLocalStorage().updateAccessToken(accessToken);
      return accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

axiosInstance.interceptors.request.use((config) => {
  const accessToken = useLocalStorage().getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// 401 이면 액세스 토큰을 한 번 재발급하고 원래 요청을 다시 보낸다. 재발급도 401 이면 세션 만료 모달을 띄운다.
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = axios.isAxiosError(error)
      ? (error.config as RetryableRequestConfig | undefined)
      : undefined;

    if (!request || request._retry || error.response?.status !== 401) {
      throw error;
    }
    request._retry = true;

    try {
      const accessToken = await updateAccessToken();
      request.headers.Authorization = `Bearer ${accessToken}`;
      return axiosInstance(request);
    } catch (refreshError) {
      if (!useLocalStorage().getAccessToken()) {
        // 로그인한 적이 없으면 만료 안내 없이 보낸다. 인터셉터는 React 밖이라 router 를 못 쓴다.
        window.location.replace('/login');
      } else if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
        // 토큰은 모달에서 지운다. 여기서 지우면 뒤따라 실패한 요청이 모달을 건너뛰고 로그인 화면으로 보낸다.
        useSessionExpiredStore.setState({ isExpired: true });
      }
      throw refreshError;
    }
  },
);
