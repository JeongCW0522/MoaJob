import type { CommonResponse } from '@/shared/types/commonResponse';

export type LoginProvider = 'kakao' | 'google';

export type MyProfile = {
  name: string;
  email: string;
  provider: LoginProvider;
  joinedAt: string;
  jobCount: number;
  questionCount: number;
};

export type ResponseMyProfile = CommonResponse<MyProfile>;
