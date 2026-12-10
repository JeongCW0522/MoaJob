import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const logout = async (): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.post<CommonResponse<null>>('/auth/logout');

  return data;
};
