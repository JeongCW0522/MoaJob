import type { CommonResponse } from '@/shared/types/commonResponse';

export type Notification = {
  id: number;
  type: 'deadline' | 'closed';
  // 누르면 이동할 공고
  jobId: number;
  message: string;
  read: boolean;
  // ISO 8601
  createdAt: string;
};

export type ResponseNotifications = CommonResponse<Notification[]>;
