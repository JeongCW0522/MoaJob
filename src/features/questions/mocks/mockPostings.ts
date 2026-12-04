import type { Posting } from '@/features/questions/types/questions';

// TODO(mock): 공고 API 가 생기면 질문이 있는 공고 목록을 서버에서 받는다.
export const MOCK_POSTINGS: Posting[] = [
  {
    id: 1,
    company: '토스',
    position: 'Frontend Developer',
    questions: [
      {
        id: 101,
        category: 'tech',
        question: 'React에서 상태 관리 라이브러리를 선택할 때 어떤 기준으로 판단하나요?',
        answer: '서버 상태와 클라이언트 상태를 먼저 나누고, 공유 범위에 맞춰 고릅니다.',
      },
      {
        id: 102,
        category: 'company',
        question: '토스 서비스 중 가장 개선하고 싶은 화면과 그 이유는?',
        answer: '',
      },
      {
        id: 103,
        category: 'personality',
        question: '팀원과 기술적인 의견이 충돌했을 때 어떻게 해결했나요?',
        answer: '근거를 정리해 작은 실험으로 비교했습니다.',
      },
      {
        id: 104,
        category: 'personality',
        question: '최근 가장 몰입해서 해결한 문제는 무엇인가요?',
        answer: '',
      },
    ],
  },
  {
    id: 2,
    company: '카카오',
    position: '웹 프론트엔드 개발자',
    questions: [
      {
        id: 201,
        category: 'tech',
        question: '대규모 트래픽에서 프론트엔드 성능을 어떻게 개선했나요?',
        answer: '',
      },
      {
        id: 202,
        category: 'company',
        question: '카카오톡의 어떤 기능을 가장 자주 쓰나요?',
        answer: '',
      },
      {
        id: 203,
        category: 'personality',
        question: '동료에게 피드백을 줄 때 신경 쓰는 점은 무엇인가요?',
        answer: '',
      },
    ],
  },
  {
    id: 3,
    company: '당근',
    position: 'Frontend Engineer',
    questions: [
      {
        id: 301,
        category: 'tech',
        question: '웹뷰와 네이티브 사이의 통신은 어떻게 구현하나요?',
        answer: '',
      },
      {
        id: 302,
        category: 'tech',
        question: '번들 크기를 줄이기 위해 해본 일은 무엇인가요?',
        answer: '코드 분할과 사용하지 않는 의존성 제거를 했습니다.',
      },
      {
        id: 303,
        category: 'company',
        question: '당근의 지역 기반 서비스에서 개선하고 싶은 점은?',
        answer: '',
      },
      {
        id: 304,
        category: 'personality',
        question: '스스로 일을 찾아서 한 경험이 있나요?',
        answer: '',
      },
      {
        id: 305,
        category: 'personality',
        question: '가장 오래 붙잡고 있던 버그는 무엇인가요?',
        answer: '',
      },
    ],
  },
  {
    id: 4,
    company: '쿠팡',
    position: 'Frontend Developer',
    questions: [
      {
        id: 401,
        category: 'tech',
        question: 'A/B 테스트를 프론트엔드에서 어떻게 구현하나요?',
        answer: '',
      },
      {
        id: 402,
        category: 'company',
        question: '쿠팡의 로켓배송 화면에서 인상 깊었던 점은?',
        answer: '',
      },
    ],
  },
];
