import type {
  NotificationSettings,
  ResponseNotificationSettings,
} from '@/features/mypage/types/notificationSettings';
import { axiosInstance } from '@/shared/lib/api';

export const updateNotificationSettings = async (
  settings: Partial<NotificationSettings>,
): Promise<ResponseNotificationSettings> => {
  const { data } = await axiosInstance.patch<ResponseNotificationSettings>(
    '/me/notification-settings',
    settings,
  );

  return data;
};
