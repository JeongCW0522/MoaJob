import type { CommonResponse } from '@/shared/types/commonResponse';

export type ResponseAccessToken = CommonResponse<{
  accessToken: string;
}>;
