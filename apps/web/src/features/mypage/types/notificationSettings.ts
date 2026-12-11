import type { CommonResponse } from '@/shared/types/commonResponse';

export type NotificationSettings = {
  notifyDeadline: boolean;
  notifyClosed: boolean;
};

export type ResponseNotificationSettings = CommonResponse<NotificationSettings>;
