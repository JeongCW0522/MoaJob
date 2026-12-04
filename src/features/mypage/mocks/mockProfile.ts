import type { MyProfile } from '@/features/mypage/types/mypage';
import { MOCK_USER } from '@/shared/constants/mockUser';

// TODO(mock): 내 정보 API가 생기면 서버 데이터로 바꾼다.
export const MOCK_PROFILE: MyProfile = {
  ...MOCK_USER,
  provider: 'kakao',
  joinedAt: '2026-11-02',
  jobCount: 8,
  questionCount: 48,
};
