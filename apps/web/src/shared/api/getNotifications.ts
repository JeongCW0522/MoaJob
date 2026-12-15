import type { ResponseNotifications } from '@/shared/types/notification';
import { axiosInstance } from '@/shared/lib/api';

export const getNotifications = async (): Promise<ResponseNotifications> => {
  const { data } = await axiosInstance.get<ResponseNotifications>('/notifications');

  return data;
};
