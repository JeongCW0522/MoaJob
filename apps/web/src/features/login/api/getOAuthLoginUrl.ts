import type { SocialProvider } from '@/features/login/types/socialProvider';

// next.config.ts 의 rewrites 가 /oauth2/* 를 API 서버로 넘긴다.
export const getOAuthLoginUrl = (provider: SocialProvider) => {
  return `/oauth2/authorization/${provider.toLowerCase()}`;
};
