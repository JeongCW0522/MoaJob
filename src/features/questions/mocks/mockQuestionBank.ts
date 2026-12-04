import type { BankCategory, BankQuestion } from '@/shared/types/questionBank';

// TODO(mock): 질문 은행 API 가 생기면 서버 데이터로 바꾼다.
export const MOCK_BANK_CATEGORIES: BankCategory[] = [
  { id: 1, name: 'JavaScript' },
  { id: 2, name: 'React' },
  { id: 3, name: 'HTML / CSS' },
  { id: 4, name: 'CS 기본' },
  { id: 5, name: '인성' },
];

const QUESTIONS_BY_CATEGORY: Record<number, [question: string, answer?: string][]> = {
  1: [
    [
      '클로저란 무엇이고 어디에 활용하나요?',
      '함수가 선언될 때의 스코프를 기억해, 함수 밖에서도 그 변수에 접근할 수 있는 성질입니다. 상태를 숨기는 모듈이나 이벤트 핸들러에서 자주 씁니다.',
    ],
    [
      'var, let, const의 차이를 설명해주세요',
      'var는 함수 스코프이고 재선언이 됩니다. let과 const는 블록 스코프이며 const는 재할당할 수 없습니다.',
    ],
    ['이벤트 루프는 어떻게 동작하나요?'],
    [
      'Promise와 async/await의 관계는 무엇인가요?',
      'async 함수는 항상 Promise를 반환하고, await는 Promise가 처리될 때까지 함수 실행을 잠시 멈춥니다.',
    ],
    ['this는 어떻게 결정되나요?'],
    [
      '얕은 복사와 깊은 복사의 차이는 무엇인가요?',
      '얕은 복사는 한 단계만 복사해 안쪽 객체를 공유하고, 깊은 복사는 안쪽 객체까지 새로 만듭니다.',
    ],
    ['이벤트 위임이란 무엇인가요?'],
    ['프로토타입 상속을 설명해주세요'],
    [
      '==와 ===의 차이는 무엇인가요?',
      '==는 타입을 바꿔 비교하고 ===는 타입까지 같아야 같다고 봅니다.',
    ],
    ['호이스팅이란 무엇인가요?'],
    [
      'debounce와 throttle은 언제 사용하나요?',
      'debounce는 입력이 멈춘 뒤 한 번, throttle은 일정 간격마다 한 번 실행해야 할 때 씁니다.',
    ],
    ['Map과 Object는 어떻게 다른가요?'],
  ],
  2: [
    [
      'React의 렌더링 과정과 Virtual DOM의 역할을 설명해주세요',
      'state나 props가 바뀌면 컴포넌트 함수가 다시 실행되어 새로운 Virtual DOM을 만듭니다. 이전 트리와 비교(Reconciliation)해 바뀐 부분만 실제 DOM에 반영(Commit)하기 때문에 불필요한 DOM 조작을 줄일 수 있습니다.',
    ],
    [
      'useEffect와 useLayoutEffect의 차이는 무엇인가요?',
      'useLayoutEffect는 화면을 그리기 전에, useEffect는 그린 뒤에 실행됩니다.',
    ],
    [
      'React에서 상태 관리 라이브러리를 선택할 때 어떤 기준으로 판단하나요?',
      '서버 상태와 클라이언트 상태를 먼저 나누고, 공유 범위와 갱신 빈도에 맞춰 고릅니다.',
    ],
    ['React Server Component를 사용하면 어떤 이점이 있나요?'],
    [
      'key prop이 필요한 이유는 무엇인가요?',
      '목록에서 어떤 항목이 바뀌었는지 React가 구분해 필요한 항목만 다시 그리게 합니다.',
    ],
    [
      '상태 끌어올리기(Lifting State Up)는 언제 사용하나요?',
      '형제 컴포넌트가 같은 상태를 써야 할 때 가장 가까운 부모로 상태를 옮깁니다.',
    ],
    [
      'React.memo, useMemo, useCallback은 각각 언제 사용하나요?',
      '렌더링 비용이 크거나 참조가 바뀌어 자식이 다시 그려지는 문제를 측정했을 때 씁니다.',
    ],
    [
      'Suspense와 Error Boundary의 역할은 무엇인가요?',
      'Suspense는 데이터를 기다리는 동안 대체 화면을 보여 주고, Error Boundary는 하위 컴포넌트의 오류를 잡아 대체 화면을 보여 줍니다.',
    ],
    [
      'Controlled / Uncontrolled 컴포넌트의 차이를 설명해주세요',
      'Controlled는 값을 React 상태로 관리하고, Uncontrolled는 DOM이 값을 가지고 ref로 읽습니다.',
    ],
    [
      'React 18의 자동 배칭(Automatic Batching)이란 무엇인가요?',
      '이벤트 핸들러 밖의 setState도 한 번에 묶어 렌더링 횟수를 줄입니다.',
    ],
    [
      'React에서 리렌더링이 발생하는 조건은 무엇인가요?',
      'state가 바뀌거나, 부모가 다시 렌더링되거나, 구독한 context 값이 바뀔 때입니다.',
    ],
    ['커스텀 훅은 언제 만드나요?'],
    [
      'useRef는 어떤 상황에서 사용하나요?',
      'DOM에 접근하거나, 렌더링과 상관없이 값을 유지해야 할 때 씁니다.',
    ],
    ['Context API의 단점은 무엇인가요?'],
    [
      'React Query를 쓰면 무엇이 편해지나요?',
      '캐싱, 중복 요청 제거, 다시 불러오기 같은 서버 상태 관리를 직접 구현하지 않아도 됩니다.',
    ],
  ],
  3: [
    [
      '시맨틱 태그를 사용하는 이유는 무엇인가요?',
      '문서 구조를 명확히 해 접근성과 검색 엔진 최적화에 도움이 됩니다.',
    ],
    ['Flexbox와 Grid는 언제 각각 사용하나요?'],
    ['position의 종류와 차이를 설명해주세요'],
    [
      'CSS 우선순위(Specificity)는 어떻게 계산되나요?',
      '인라인 스타일, id, class·속성·가상 클래스, 태그 순으로 점수를 매겨 비교합니다.',
    ],
    ['반응형 웹을 만들 때 고려하는 점은 무엇인가요?'],
    [
      'Reflow와 Repaint의 차이는 무엇인가요?',
      'Reflow는 레이아웃을 다시 계산하고, Repaint는 색처럼 모양만 다시 그립니다.',
    ],
    ['웹 접근성을 위해 신경 쓰는 부분은 무엇인가요?'],
    ['box-sizing: border-box는 무엇을 바꾸나요?'],
  ],
  4: [
    [
      '브라우저에 URL을 입력하면 어떤 일이 일어나나요?',
      'DNS 조회, TCP·TLS 연결, HTTP 요청, 응답을 받아 파싱하고 렌더링하는 순서로 진행됩니다.',
    ],
    ['HTTP와 HTTPS의 차이는 무엇인가요?'],
    ['쿠키, 세션, 로컬 스토리지의 차이를 설명해주세요'],
    [
      'CORS는 왜 발생하고 어떻게 해결하나요?',
      '다른 출처로 요청할 때 브라우저가 막는 정책입니다. 서버가 허용 헤더를 보내 해결합니다.',
    ],
    ['프로세스와 스레드의 차이는 무엇인가요?'],
    ['REST API의 특징은 무엇인가요?'],
    ['브라우저 캐시는 어떻게 동작하나요?'],
  ],
  5: [
    [
      '팀원과 기술적인 의견이 충돌했을 때 어떻게 해결했나요?',
      '각자 근거를 정리해 작은 실험으로 비교하고, 결과를 보고 함께 정했습니다.',
    ],
    ['최근 가장 몰입해서 해결한 문제는 무엇인가요?'],
    ['실패했던 경험과 그 경험에서 배운 점을 말해주세요'],
    ['우리 회사에 지원한 이유는 무엇인가요?'],
    ['5년 뒤 어떤 개발자가 되고 싶나요?'],
    ['일정이 부족할 때 우선순위를 어떻게 정하나요?'],
  ],
};

let nextId = 1;

export const MOCK_BANK_QUESTIONS: BankQuestion[] = Object.entries(QUESTIONS_BY_CATEGORY).flatMap(
  ([categoryId, questions]) =>
    questions.map(([question, answer = '']) => ({
      id: nextId++,
      categoryId: Number(categoryId),
      question,
      answer,
    })),
);
