import type { Notification } from '@/shared/types/notification';

// TODO(mock): 알림 API가 생기면 서버 데이터로 바꾼다.
export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 1, message: '[토스] Frontend Developer 공고 마감이 하루 남았어요', time: '방금 전', read: false },
  { id: 2, message: '[카카오] 웹 프론트엔드 개발자 공고 마감이 하루 남았어요', time: '2시간 전', read: false },
  { id: 3, message: '[야놀자] FE 주니어 개발자 공고가 마감되었어요', time: '어제', read: true },
  { id: 4, message: '[우아한형제들] 웹 프론트엔드 개발자 공고가 마감되었어요', time: '11월 25일', read: true },
];
