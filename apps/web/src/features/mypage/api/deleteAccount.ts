import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const deleteAccount = async (): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.delete<CommonResponse<null>>('/me');

  return data;
};
