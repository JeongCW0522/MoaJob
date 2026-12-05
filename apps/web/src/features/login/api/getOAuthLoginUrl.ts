import type { SocialProvider } from '@/features/login/types/socialProvider';

// TODO(mock): 서버 OAuth 시작 주소가 정해지면 바꾼다.
export const getOAuthLoginUrl = (provider: SocialProvider) => {
  return `/oauth2/authorization/${provider.toLowerCase()}`;
};
