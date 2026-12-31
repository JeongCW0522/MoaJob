import type { Todo } from '@/features/dash/types/todo';
import type { StageResults } from '@/features/job-detail/types/selectionStage';
import type { Job } from '@/shared/types/job';
import type { JobQuestion } from '@/shared/types/question';

// 랜딩에서 제품 화면을 보여 주는 예시 데이터. 서버 데이터로 바뀌지 않는다.
export const DEMO_TODAY = new Date(2026, 11, 7);

const BASE_JOB = { url: '#', isClosed: false, createdAt: '2026-11-20', appliedDate: null };

export const DEMO_JOBS: Job[] = [
  {
    ...BASE_JOB,
    id: 1,
    company: '모아테크',
    position: 'Frontend Developer (Web Platform)',
    source: '원티드',
    employmentType: '정규직',
    dueDate: '12.06 (일)',
    dday: -1,
    status: 'document',
    isClosed: true,
  },
  {
    ...BASE_JOB,
    id: 2,
    company: '그린커머스',
    position: '웹 프론트엔드 개발자 (신입)',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '12.08 (화)',
    dday: 1,
    status: 'applied',
  },
  {
    ...BASE_JOB,
    id: 3,
    company: '하루랩',
    position: 'FE 체험형 인턴',
    source: '사람인',
    employmentType: '6개월 인턴',
    dueDate: '12.12 (토)',
    dday: 5,
    status: 'planned',
  },
  {
    ...BASE_JOB,
    id: 4,
    company: '브릿지웍스',
    position: 'Web Frontend 인턴',
    source: '잡코리아',
    employmentType: '3개월 인턴',
    dueDate: '12.20 (일)',
    dday: 13,
    status: 'assignment',
    createdAt: '2026-12-05',
  },
  {
    ...BASE_JOB,
    id: 5,
    company: '새벽마트',
    position: '프론트엔드 개발자 (인턴)',
    source: '원티드',
    employmentType: '6개월 인턴',
    dueDate: '12.22 (화)',
    dday: 15,
    status: 'planned',
    createdAt: '2026-12-09',
  },
  {
    ...BASE_JOB,
    id: 6,
    company: '빠른상점',
    position: 'Frontend Developer',
    source: '원티드',
    employmentType: '정규직',
    dueDate: '11.30 (월)',
    dday: -7,
    status: 'final',
    isClosed: true,
  },
  {
    ...BASE_JOB,
    id: 7,
    company: '한그릇',
    position: '웹 프론트엔드 개발자',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '11.25 (수)',
    dday: -12,
    status: 'rejected',
    isClosed: true,
  },
];

// 타임라인은 지원한 공고를 빼므로, 마감과 마감 임박 막대도 보이도록 모두 지원 전으로 바꿔 넘긴다.
export const DEMO_TIMELINE_JOBS: Job[] = DEMO_JOBS.map((job) => ({
  ...job,
  status: job.isClosed ? 'closed' : 'planned',
}));

export const DEMO_TODOS: Todo[] = [
  {
    id: 3,
    type: 'deadline',
    title: '하루랩 · FE 체험형 인턴',
    description: '마감 D-5 · 아직 지원하지 않았어요',
  },
  {
    id: 2,
    type: 'result',
    title: '그린커머스 · 웹 프론트엔드 개발자',
    description: '지원 후 14일 지남 · 결과를 입력해 주세요',
  },
  {
    id: 6,
    type: 'retro',
    title: '빠른상점 · Frontend Developer',
    description: '최종 합격 · 회고를 남겨보세요',
  },
  {
    id: 7,
    type: 'retro',
    title: '한그릇 · 웹 프론트엔드 개발자',
    description: '불합격 · 회고를 남겨보세요',
  },
];

export const DEMO_STAGES: StageResults = {
  document: 'Pass',
  assignment: 'None',
  first: 'Pending',
  second: 'None',
  final: 'None',
};

export const DEMO_QUESTIONS: JobQuestion[] = [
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
    question: '모아테크 서비스 중 가장 개선하고 싶은 화면과 그 이유는 무엇인가요?',
    answer: '공고 목록 화면입니다.',
  },
  {
    id: 3,
    category: 'personality',
    question: '팀원과 기술적인 의견이 충돌했을 때 어떻게 해결했나요?',
    answer: '',
  },
];
