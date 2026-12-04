'use client';

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { DashboardHeroDeco } from '@/assets';
import { JobList } from '@/features/dash/components/JobList';
import { TodoPanel } from '@/features/dash/components/TodoPanel';
import type { Job, JobFilter, JobStatus } from '@/features/dash/types/job';
import type { Todo } from '@/features/dash/types/todo';
import { Button } from '@/shared/components/Button/Button';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { Input } from '@/shared/components/Input/Input';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { SortToggle } from '@/shared/components/Toggle/SortToggle';
import { MOCK_USER } from '@/shared/constants/mockUser';
import type { SortOrder } from '@/shared/types/sortOrder';

// TODO(mock): 공고 목록 API가 생기면 서버 데이터로 바꾼다. 배열 순서를 최신 등록순으로 본다.
const MOCK_JOBS: Job[] = [
  {
    id: 1,
    company: '토스',
    position: 'Frontend Developer (Web Platform)',
    source: '원티드',
    employmentType: '정규직',
    dueDate: '12.06 (토)',
    dday: 3,
    status: 'document',
    url: 'https://www.wanted.co.kr',
  },
  {
    id: 2,
    company: '카카오',
    position: '웹 프론트엔드 개발자 (신입)',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '12.08 (월)',
    dday: 5,
    status: 'applied',
    url: 'https://careers.kakao.com',
  },
  {
    id: 3,
    company: '네이버',
    position: 'FE 체험형 인턴',
    source: '사람인',
    employmentType: '6개월 인턴',
    dueDate: '12.12 (금)',
    dday: 9,
    status: 'planned',
    url: 'https://www.saramin.co.kr',
  },
  {
    id: 4,
    company: '당근',
    position: 'Frontend Engineer',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: null,
    dday: null,
    status: 'first',
    url: 'https://about.daangn.com',
  },
  {
    id: 5,
    company: '라인플러스',
    position: 'Web Frontend 인턴',
    source: '잡코리아',
    employmentType: '3개월 인턴',
    dueDate: '12.20 (토)',
    dday: 17,
    status: 'assignment',
    url: 'https://www.jobkorea.co.kr',
  },
  {
    id: 6,
    company: '컬리',
    position: '프론트엔드 개발자 (인턴)',
    source: '원티드',
    employmentType: '6개월 인턴',
    dueDate: '12.22 (월)',
    dday: 19,
    status: 'planned',
    url: 'https://www.wanted.co.kr',
  },
  {
    id: 7,
    company: '무신사',
    position: '프론트엔드 개발자 (신입)',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '12.31 (수)',
    dday: 28,
    status: 'applied',
    url: 'https://corp.musinsa.com',
  },
  {
    id: 8,
    company: '쿠팡',
    position: 'Frontend Developer',
    source: '원티드',
    employmentType: '정규직',
    dueDate: '11.30 (일)',
    dday: -3,
    status: 'final',
    url: 'https://www.wanted.co.kr',
  },
  {
    id: 9,
    company: '우아한형제들',
    position: '웹 프론트엔드 개발자',
    source: '자사 홈페이지',
    employmentType: '정규직',
    dueDate: '11.25 (화)',
    dday: -8,
    status: 'rejected',
    url: 'https://career.woowahan.com',
  },
  {
    id: 10,
    company: '야놀자',
    position: 'FE 주니어 개발자',
    source: '사람인',
    employmentType: '계약직',
    dueDate: '11.28 (금)',
    dday: -5,
    status: 'closed',
    url: 'https://www.saramin.co.kr',
  },
];

// TODO(mock): 할 일 API가 생기면 서버 데이터로 바꾼다.
const MOCK_TODOS: Todo[] = [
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

const FILTERS: { label: string; value: JobFilter; status?: JobStatus }[] = [
  { label: '전체', value: 'all' },
  { label: '합격', value: 'passed', status: 'final' },
  { label: '불합격', value: 'rejected', status: 'rejected' },
  { label: '마감', value: 'closed', status: 'closed' },
];

// 상시 채용과 마감 지난 공고는 마감 임박순에서 뒤로 보낸다.
const getDeadlineRank = (dday: Job['dday']) => (dday === null || dday < 0 ? Infinity : dday);

export const DashboardContainer = () => {
  const [filter, setFilter] = useState<JobFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('latest');
  const [query, setQuery] = useState('');
  // TODO(mock): 공고 삭제 API가 생기면 useMutation 으로 지우고 목록 쿼리를 invalidate 한다.
  const [jobs, setJobs] = useState(MOCK_JOBS);
  const [deleteTarget, setDeleteTarget] = useState<Job>();

  const handleDeleteConfirm = () => {
    setJobs((prev) => prev.filter((job) => job.id !== deleteTarget?.id));
    setDeleteTarget(undefined);
  };

  const getFilterCount = (status?: JobStatus) =>
    status ? jobs.filter((job) => job.status === status).length : jobs.length;

  const filterStatus = FILTERS.find((item) => item.value === filter)?.status;
  const keyword = query.trim().toLowerCase();
  const visibleJobs = jobs.filter((job) => !filterStatus || job.status === filterStatus)
    .filter((job) => `${job.company} ${job.position}`.toLowerCase().includes(keyword))
    .toSorted((a, b) =>
      sortOrder === 'deadline' ? getDeadlineRank(a.dday) - getDeadlineRank(b.dday) : 0,
    );

  const dueThisWeek = jobs.filter(
    (job) => job.dday !== null && job.dday >= 0 && job.dday <= 7,
  );

  return (
    <div className='flex flex-col gap-6 pb-6'>
      <section className='relative flex h-30 items-center overflow-hidden rounded-[16px] bg-linear-to-r from-primary-100 to-primary-200 px-7 py-4.5'>
        <div className='flex flex-col items-start gap-1.5'>
          <span className='rounded-full bg-surface-card px-2.5 py-0.5 text-small leading-normal font-bold text-primary-default'>
            이번 주 마감 {dueThisWeek.length}건
          </span>
          <h1 className='typo-title-bold text-neutral-default'>
            {MOCK_USER.name}님, 마감이 다가오는 공고가 있어요
          </h1>
          <p className='typo-caption-regular whitespace-pre text-neutral-subtle'>
            {/* 시안처럼 한 줄에 들어가게 포지션 끝의 괄호 설명은 뺀다. */}
            {dueThisWeek
              .map(
                (job) => `${job.company} ${job.position.replace(/\s*\(.*\)$/, '')} D-${job.dday}`,
              )
              .join('  ·  ')}
          </p>
        </div>
        <DashboardHeroDeco aria-hidden='true' className='absolute -top-17.5 -right-2.5' />
      </section>

      <div className='flex items-start gap-5'>
        <div className='flex min-w-0 flex-1 flex-col gap-6'>
          <div className='flex items-center gap-4'>
            <div className='flex flex-1 gap-2'>
              {FILTERS.map(({ label, value, status }) => (
                <FilterTab
                  key={value}
                  selected={filter === value}
                  count={getFilterCount(status)}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </FilterTab>
              ))}
            </div>

            <Input
              aria-label='공고 검색'
              placeholder='회사명, 포지션으로 검색'
              icon={<Search />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className='w-55 h-10'
            />
            <SortToggle value={sortOrder} onChange={setSortOrder} />
          </div>
          <JobList jobs={visibleJobs} onDelete={setDeleteTarget} />
        </div>

        <aside className='flex w-68 shrink-0 flex-col gap-6.5'>
          <Button size='m' icon={<Plus />} className='w-full'>
            공고 추가
          </Button>
          <TodoPanel todos={MOCK_TODOS} />
        </aside>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(undefined)}
        type='Danger'
        title={`[${deleteTarget?.company}] ${deleteTarget?.position} 공고를 삭제할까요?`}
        description='공고에 작성한 면접 질문과 회고도 함께 삭제되며, 복구할 수 없어요.'
        confirmLabel='삭제'
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};
