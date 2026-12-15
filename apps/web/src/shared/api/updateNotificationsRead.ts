import type { CommonResponse } from '@/shared/types/commonResponse';
import { axiosInstance } from '@/shared/lib/api';

export const updateNotificationsRead = async (): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.patch<CommonResponse<null>>('/notifications/read-all');

  return data;
};
