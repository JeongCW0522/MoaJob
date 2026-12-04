import type { BankCategory, BankQuestion } from '@/features/job-detail/types/jobDetail';

// TODO(mock): 질문 은행 API가 생기면 서버 데이터로 바꾼다.
export const MOCK_BANK_CATEGORIES: BankCategory[] = [
  { id: 1, name: 'JavaScript' },
  { id: 2, name: 'React' },
  { id: 3, name: 'HTML / CSS' },
  { id: 4, name: 'CS 기본' },
  { id: 5, name: '인성' },
];

export const MOCK_BANK_QUESTIONS: BankQuestion[] = [
  {
    id: 1,
    categoryId: 2,
    question: 'React의 렌더링 과정과 Virtual DOM의 역할을 설명해주세요',
    answer: '상태가 바뀌면 새 가상 DOM을 만들고 이전과 비교해 바뀐 부분만 실제 DOM에 반영합니다.',
  },
  {
    id: 2,
    categoryId: 2,
    question: 'useEffect와 useLayoutEffect의 차이는 무엇인가요?',
    answer: 'useLayoutEffect는 화면을 그리기 전에, useEffect는 그린 뒤에 실행됩니다.',
  },
  {
    id: 3,
    categoryId: 2,
    question: 'React Server Component를 사용하면 어떤 이점이 있나요?',
    answer: '서버에서만 실행되는 코드는 번들에 포함되지 않아 클라이언트 JS가 줄어듭니다.',
  },
  {
    id: 4,
    categoryId: 2,
    question: 'key prop이 필요한 이유는 무엇인가요?',
    answer: '목록에서 각 항목을 구분해 다시 그릴 때 상태를 올바르게 유지하기 위해서입니다.',
  },
  {
    id: 5,
    categoryId: 2,
    question: '상태 끌어올리기(Lifting State Up)는 언제 사용하나요?',
    answer: '형제 컴포넌트가 같은 상태를 써야 할 때 가장 가까운 공통 부모로 옮깁니다.',
  },
  { id: 6, categoryId: 1, question: '클로저란 무엇이고 어디에 활용했나요?', answer: '' },
  {
    id: 7,
    categoryId: 1,
    question: '이벤트 루프가 동작하는 방식을 설명해주세요',
    answer: '콜 스택이 비면 태스크 큐의 작업을 하나씩 꺼내 실행합니다.',
  },
  {
    id: 8,
    categoryId: 3,
    question: 'CSS 박스 모델을 설명해주세요',
    answer: '콘텐츠, 패딩, 테두리, 마진으로 요소의 크기와 간격이 정해집니다.',
  },
  { id: 9, categoryId: 4, question: 'HTTP와 HTTPS의 차이는 무엇인가요?', answer: '' },
  {
    id: 10,
    categoryId: 5,
    question: '실패했던 경험과 그 경험에서 배운 점을 말해주세요',
    answer: '',
  },
];
