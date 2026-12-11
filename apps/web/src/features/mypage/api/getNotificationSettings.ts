import type { ResponseNotificationSettings } from '@/features/mypage/types/notificationSettings';
import { axiosInstance } from '@/shared/lib/api';

export const getNotificationSettings = async (): Promise<ResponseNotificationSettings> => {
  const { data } = await axiosInstance.get<ResponseNotificationSettings>(
    '/me/notification-settings',
  );

  return data;
};
