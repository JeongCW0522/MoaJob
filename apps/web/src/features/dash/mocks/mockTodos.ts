import type { Todo } from '@/features/dash/types/todo';

// TODO(mock): 할 일 API가 생기면 서버 데이터로 바꾼다.
export const MOCK_TODOS: Todo[] = [
  {
    id: 3,
    type: 'deadline',
    title: '네이버 · FE 체험형 인턴',
    description: '마감 D-9 · 아직 지원하지 않았어요',
  },
  {
    id: 2,
    type: 'result',
    title: '카카오 · 웹 프론트엔드 개발자',
    description: '지원 후 14일 지남 · 결과를 입력해 주세요',
  },
  {
    id: 8,
    type: 'retro',
    title: '쿠팡 · Frontend Developer',
    description: '최종 합격 · 회고를 남겨보세요',
  },
  {
    id: 9,
    type: 'retro',
    title: '우아한형제들 · 웹 프론트엔드 개발자',
    description: '불합격 · 회고를 남겨보세요',
  },
];
