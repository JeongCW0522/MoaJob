'use client';

import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { DashboardHeroDeco } from '@/assets';
import { JobList } from '@/features/dash/components/list/JobList';
import { JobListEmpty } from '@/features/dash/components/list/JobListEmpty';
import { JobListSkeleton } from '@/features/dash/components/list/JobListSkeleton';
import { JobTimeline } from '@/features/dash/components/timeline/JobTimeline';
import { JobTimelineSkeleton } from '@/features/dash/components/timeline/JobTimelineSkeleton';
import { MOCK_JOBS } from '@/features/dash/mocks/mockJobs';
import { MOCK_TODOS } from '@/features/dash/mocks/mockTodos';
import { TodoPanel } from '@/features/dash/components/todo/TodoPanel';
import type { Job, JobFilter, JobStatus } from '@/features/dash/types/job';
import { AddJobModal } from '@/features/job-create/components/AddJobModal';
import { Button } from '@/shared/components/Button/Button';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { Input } from '@/shared/components/Input/Input';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { createToast } from '@/shared/components/Toast/toastStore';
import { SortToggle } from '@/shared/components/Toggle/SortToggle';
import { useMyProfile } from '@/shared/hooks/useMyProfile';
import type { SortOrder } from '@/shared/types/sortOrder';

const FILTERS: { label: string; value: JobFilter; status?: JobStatus }[] = [
  { label: '전체', value: 'all' },
  { label: '합격', value: 'passed', status: 'final' },
  { label: '불합격', value: 'rejected', status: 'rejected' },
  { label: '마감', value: 'closed', status: 'closed' },
];

// 상시 채용과 마감 지난 공고는 마감 임박순에서 뒤로 보낸다.
const getDeadlineRank = (dday: Job['dday']) => (dday === null || dday < 0 ? Infinity : dday);

export const DashboardContainer = () => {
  const { data: profile, isPending: isProfilePending } = useMyProfile();
  const [filter, setFilter] = useState<JobFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('latest');
  const [query, setQuery] = useState('');
  // TODO(mock): 공고 삭제 API가 생기면 useMutation 으로 지우고 목록 쿼리를 invalidate 한다.
  const [jobs, setJobs] = useState(MOCK_JOBS);
  const [deleteTarget, setDeleteTarget] = useState<Job>();
  const [isAddOpen, setIsAddOpen] = useState(false);
  // TODO(mock): 공고 목록 API가 생기면 useQuery 의 isPending 으로 바꾼다. 지금은 스켈레톤을 보려고 1초 늦춘다.
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const index = jobs.findIndex((job) => job.id === target.id);
    setJobs((prev) => prev.filter((job) => job.id !== target.id));
    setDeleteTarget(undefined);

    createToast({
      type: 'Success',
      message: '공고를 삭제했어요',
      action: {
        label: '실행 취소',
        onClick: () => setJobs((prev) => prev.toSpliced(index, 0, target)),
      },
      // 실행 취소는 프론트에서만 하므로 토스트가 사라진 뒤에 삭제 요청을 보낸다.
      // TODO(mock): 공고 삭제 API 가 생기면 여기서 삭제 mutation 을 부른다.
      onExpire: () => {},
    });
  };

  const getFilterCount = (status?: JobStatus) =>
    status ? jobs.filter((job) => job.status === status).length : jobs.length;

  const filterStatus = FILTERS.find((item) => item.value === filter)?.status;
  const keyword = query.trim().toLowerCase();
  const visibleJobs = jobs
    .filter((job) => !filterStatus || job.status === filterStatus)
    .filter((job) => `${job.company} ${job.position}`.toLowerCase().includes(keyword))
    .toSorted((a, b) =>
      sortOrder === 'deadline' ? getDeadlineRank(a.dday) - getDeadlineRank(b.dday) : 0,
    );

  const dueThisWeek = jobs.filter((job) => job.dday !== null && job.dday >= 0 && job.dday <= 7);
  const isEmpty = jobs.length === 0;

  // 이름을 못 받아도 공고는 볼 수 있으니 호칭만 뺀다.
  const greeting = profile ? `${profile.name}님, ` : '';

  const getHero = () => {
    if (isLoading || isProfilePending) {
      return {
        title: '공고를 불러오는 중이에요',
        description: '잠시만 기다려주세요. 마감일과 진행 상태를 정리하고 있어요.',
      };
    }
    if (isEmpty) {
      return {
        chip: '시작하기',
        title: `${greeting}첫 공고를 추가해보세요`,
        description: '채용 공고 링크만 붙여넣으면 출처와 마감일을 자동으로 채워드려요.',
      };
    }
    return {
      chip: `이번 주 마감 ${dueThisWeek.length}건`,
      title: `${greeting}마감이 다가오는 공고가 있어요`,
      // 시안처럼 한 줄에 들어가게 포지션 끝의 괄호 설명은 뺀다.
      description: dueThisWeek
        .map((job) => `${job.company} ${job.position.replace(/\s*\(.*\)$/, '')} D-${job.dday}`)
        .join('  ·  '),
    };
  };
  const hero = getHero();

  return (
    <div className='flex flex-col gap-6 pb-6'>
      <section className='relative flex h-30 items-center overflow-hidden rounded-[16px] bg-linear-to-r from-primary-100 to-primary-200 px-7 py-4.5'>
        <div className='flex flex-col items-start gap-1.5'>
          {hero.chip && (
            <span className='rounded-full bg-surface-card px-2.5 py-0.5 text-small leading-normal font-bold text-primary-default'>
              {hero.chip}
            </span>
          )}
          <h1 className='typo-title-bold text-neutral-default'>{hero.title}</h1>
          <p className='typo-caption-regular whitespace-pre text-neutral-subtle'>
            {hero.description}
          </p>
        </div>
        <DashboardHeroDeco aria-hidden='true' className='absolute -top-17.5 -right-2.5' />
      </section>

      {/* 오늘 날짜를 서버와 브라우저가 다르게 볼 수 있어 불러온 뒤에만 그린다. */}
      {isLoading ? <JobTimelineSkeleton /> : !isEmpty && <JobTimeline jobs={jobs} />}

      <div className='flex items-start gap-5'>
        <div className='flex min-w-0 flex-1 flex-col gap-6'>
          <div className='flex items-center gap-4'>
            <div className='flex flex-1 gap-2'>
              {FILTERS.map(({ label, value, status }) => (
                <FilterTab
                  key={value}
                  selected={filter === value}
                  count={isLoading ? '–' : getFilterCount(status)}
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
          {isLoading ? (
            <JobListSkeleton />
          ) : visibleJobs.length > 0 ? (
            <JobList jobs={visibleJobs} onDelete={setDeleteTarget} />
          ) : (
            <JobListEmpty isEmpty={isEmpty} filter={filter} hasQuery={!!keyword} />
          )}
        </div>

        <aside className='flex w-68 shrink-0 flex-col gap-6.5'>
          <Button
            size='m'
            icon={<Plus />}
            className='w-full h-10'
            onClick={() => setIsAddOpen(true)}
          >
            공고 추가
          </Button>
          {/* TODO(mock): 할 일 API 가 생기면 서버가 빈 목록을 준다. 지금은 공고가 없으면 비운다. */}
          <TodoPanel todos={isEmpty ? [] : MOCK_TODOS} />
        </aside>
      </div>

      <AddJobModal open={isAddOpen} onOpenChange={setIsAddOpen} />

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
