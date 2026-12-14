import type { JobQuestion } from '@/shared/types/question';

// TODO(mock): 공고 면접 질문 API가 생기면 서버 데이터로 바꾼다.

const MOCK_QUESTIONS: JobQuestion[] = [
  {
    id: 1,
    category: 'tech',
    question: 'React에서 상태 관리 라이브러리를 선택할 때 어떤 기준으로 판단하나요?',
    answer:
      '서버 상태와 클라이언트 상태를 먼저 구분합니다. 서버 상태는 캐싱·재요청이 중요해서 TanStack Query로 관리하고, 전역 UI 상태는 규모가 작으면 Context, 업데이트가 잦으면 Zustand를 선택했습니다. 이전 프로젝트에서 이 기준으로 리렌더링을 40% 줄였습니다.',
  },
  {
    id: 2,
    category: 'company',
    question: '토스 서비스 중 가장 개선하고 싶은 화면과 그 이유는 무엇인가요?',
    answer:
      '송금 완료 화면입니다. 완료 후 다음 행동이 한눈에 보이지 않아, 자주 쓰는 다음 행동을 먼저 보여 주면 재방문이 늘 것이라 생각했습니다.',
  },
  {
    id: 3,
    category: 'personality',
    question: '팀원과 기술적인 의견이 충돌했을 때 어떻게 해결했나요?',
    answer: '',
  },
  {
    id: 4,
    category: 'personality',
    question: '최근 가장 몰입해서 해결한 문제는 무엇인가요?',
    answer:
      '폼 입력이 느려지는 문제를 프로파일러로 추적해, 입력마다 전체 목록이 다시 그려지던 원인을 찾아 상태를 분리했습니다.',
  },
];

// 3번 공고는 질문이 없는 상태를 보여 준다.
export const getMockJobQuestions = (id: number): JobQuestion[] => (id === 3 ? [] : MOCK_QUESTIONS);
