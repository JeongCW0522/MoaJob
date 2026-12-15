import type { CommonResponse } from '@/shared/types/commonResponse';
import { axiosInstance } from '@/shared/lib/api';

export const updateNotificationRead = async (
  notificationId: number,
): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.patch<CommonResponse<null>>(
    `/notifications/${notificationId}/read`,
  );

  return data;
};
