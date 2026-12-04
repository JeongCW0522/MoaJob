import type { JobDetail } from '@/features/job-detail/types/jobDetail';
import type { JobQuestion } from '@/shared/types/question';
import type { StageResults } from '@/features/job-detail/types/selectionStage';

// TODO(mock): 공고 상세 API가 생기면 서버 데이터로 바꾼다. 대시보드 목데이터와 같은 공고다.

const createStages = (stages: Partial<StageResults> = {}): StageResults => ({
  document: 'Pending',
  assignment: 'None',
  first: 'None',
  second: 'None',
  final: 'None',
  ...stages,
});

const MOCK_JOB_DETAILS: JobDetail[] = [
  {
    id: 1,
    url: 'https://www.wanted.co.kr/wd/231544',
    company: '토스',
    position: 'Frontend Developer (Web Platform)',
    source: '원티드',
    employmentType: '정규직',
    dueDate: '2026-12-06',
    appliedDate: '2026-11-28',
    isClosed: false,
    stages: createStages({ document: 'Pass', first: 'Pending' }),
    retrospect: '',
  },
  {
    id: 2,
    url: 'https://careers.kakao.com',
    company: '카카오',
    position: '웹 프론트엔드 개발자 (신입)',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '2026-12-08',
    appliedDate: '2026-11-20',
    isClosed: false,
    stages: createStages(),
    retrospect: '',
  },
  {
    id: 3,
    url: 'https://www.saramin.co.kr',
    company: '네이버',
    position: 'FE 체험형 인턴',
    source: '사람인',
    employmentType: '6개월 인턴',
    dueDate: '2026-12-12',
    appliedDate: null,
    isClosed: false,
    stages: createStages(),
    retrospect: '',
  },
  {
    id: 4,
    url: 'https://about.daangn.com',
    company: '당근',
    position: 'Frontend Engineer',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: null,
    appliedDate: '2026-11-10',
    isClosed: false,
    stages: createStages({ document: 'Pass', first: 'Pass', second: 'Pending' }),
    retrospect: '',
  },
  {
    id: 5,
    url: 'https://www.jobkorea.co.kr',
    company: '라인플러스',
    position: 'Web Frontend 인턴',
    source: '잡코리아',
    employmentType: '3개월 인턴',
    dueDate: '2026-12-20',
    appliedDate: '2026-11-15',
    isClosed: false,
    stages: createStages({ document: 'Pass', assignment: 'Pass', first: 'Pending' }),
    retrospect: '',
  },
  {
    id: 6,
    url: 'https://www.wanted.co.kr',
    company: '컬리',
    position: '프론트엔드 개발자 (인턴)',
    source: '원티드',
    employmentType: '6개월 인턴',
    dueDate: '2026-12-22',
    appliedDate: null,
    isClosed: false,
    stages: createStages(),
    retrospect: '',
  },
  {
    id: 7,
    url: 'https://corp.musinsa.com',
    company: '무신사',
    position: '프론트엔드 개발자 (신입)',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '2026-12-31',
    appliedDate: '2026-11-25',
    isClosed: false,
    stages: createStages(),
    retrospect: '',
  },
  {
    id: 8,
    url: 'https://www.wanted.co.kr',
    company: '쿠팡',
    position: 'Frontend Developer',
    source: '원티드',
    employmentType: '정규직',
    dueDate: '2026-11-30',
    appliedDate: '2026-11-01',
    isClosed: true,
    stages: createStages({ document: 'Pass', first: 'Pass', second: 'Pass', final: 'Pass' }),
    retrospect:
      '2차 면접에서 대규모 트래픽 상황의 렌더링 최적화 질문에 구체적인 수치로 답하지 못했다. 1차 면접에서 좋은 반응을 얻은 프로젝트 경험은 STAR 구조로 정리해둔 덕분이었다. 다음 지원 전에는 성능 개선 사례를 지표 중심으로 다시 정리하고, 가상 스크롤·메모이제이션 관련 질문을 질문 은행에 추가해 연습하자.',
  },
  {
    id: 9,
    url: 'https://career.woowahan.com',
    company: '우아한형제들',
    position: '웹 프론트엔드 개발자',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '2026-11-25',
    appliedDate: '2026-11-05',
    isClosed: true,
    stages: createStages({ document: 'Pass', first: 'Fail' }),
    retrospect: '',
  },
  {
    id: 10,
    url: 'https://www.saramin.co.kr',
    company: '야놀자',
    position: 'FE 주니어 개발자',
    source: '사람인',
    employmentType: '계약직',
    dueDate: '2026-11-28',
    appliedDate: null,
    isClosed: true,
    stages: createStages(),
    retrospect: '',
  },
];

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

// 네이버(3) 공고는 질문이 없는 상태를 보여 준다.
export const getMockJobDetail = (id: number) => MOCK_JOB_DETAILS.find((job) => job.id === id);

export const getMockJobQuestions = (id: number): JobQuestion[] => (id === 3 ? [] : MOCK_QUESTIONS);
