'use client';

import { useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Plus, Search } from 'lucide-react';
import { DashboardHero } from '@/features/dash/components/DashboardHero';
import { JobGrid } from '@/features/dash/components/list/JobGrid';
import { JobGridSkeleton } from '@/features/dash/components/list/JobGridSkeleton';
import { JobList } from '@/features/dash/components/list/JobList';
import { JobListEmpty } from '@/features/dash/components/list/JobListEmpty';
import { JobListSkeleton } from '@/features/dash/components/list/JobListSkeleton';
import { ViewToggle } from '@/features/dash/components/list/ViewToggle';
import { JobTimeline } from '@/features/dash/components/timeline/JobTimeline';
import { MobileAddButton } from '@/features/dash/components/MobileAddButton';
import { JobTimelineSkeleton } from '@/features/dash/components/timeline/JobTimelineSkeleton';
import { MobileTodoButton } from '@/features/dash/components/todo/MobileTodoButton';
import { TodoPanel } from '@/features/dash/components/todo/TodoPanel';
import { useTodos } from '@/features/dash/hooks/useTodos';
import { useUpdateJobOrder } from '@/features/dash/hooks/useUpdateJobOrder';
import { useViewModeStore } from '@/features/dash/store/viewModeStore';
import type { Job, JobFilter, JobStatus } from '@/shared/types/job';
import { AddJobModal } from '@/features/job-create/components/AddJobModal';
import { Button } from '@/shared/components/Button/Button';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { Input } from '@/shared/components/Input/Input';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { createToast } from '@/shared/components/Toast/toastStore';
import { SortToggle } from '@/shared/components/Toggle/SortToggle';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDeleteJob } from '@/shared/hooks/useDeleteJob';
import { useDropOrder } from '@/shared/hooks/useDropOrder';
import { useJobs } from '@/shared/hooks/useJobs';
import { useMyProfile } from '@/shared/hooks/useMyProfile';
import type { SortOrder } from '@/shared/types/sortOrder';

const FILTERS: { label: string; value: JobFilter; status?: JobStatus }[] = [
  { label: '전체', value: 'all' },
  { label: '합격', value: 'passed', status: 'final' },
  { label: '불합격', value: 'rejected', status: 'rejected' },
  { label: '마감', value: 'closed', status: 'closed' },
];

const NO_JOBS: Job[] = [];

// 상시 채용과 마감 지난 공고는 마감 임박순에서 뒤로 보낸다.
const getDeadlineRank = (dday: Job['dday']) => (dday === null || dday < 0 ? Infinity : dday);

export const DashboardContainer = () => {
  const { data: profile, isPending: isProfilePending } = useMyProfile();
  const [filter, setFilter] = useState<JobFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const viewMode = useViewModeStore((state) => state.viewMode);
  const [query, setQuery] = useState('');
  const searchQuery = useDebouncedValue(query).trim();
  const { data = NO_JOBS, isPending: isLoading, isLoadingError, error } = useJobs();
  const { items: serverJobs, updateItems } = useDropOrder(data);
  const updateOrder = useUpdateJobOrder();
  // 실행 취소할 수 있게 삭제 요청은 토스트가 사라진 뒤에 보내고, 그때까지는 화면에서만 숨긴다.
  const [hiddenIds, setHiddenIds] = useState<number[]>([]);
  const jobs = serverJobs.filter((job) => !hiddenIds.includes(job.id));
  const { data: serverTodos = [] } = useTodos();
  const todos = serverTodos.filter((todo) => !hiddenIds.includes(todo.id));
  const [deleteTarget, setDeleteTarget] = useState<Job>();
  const deleteJob = useDeleteJob();
  const [isAddOpen, setIsAddOpen] = useState(false);

  // 처음부터 못 받았을 때만 app/error.tsx 의 '일시적인 오류' 화면을 보여 준다. 보던 공고가 있으면 그대로 둔다.
  if (isLoadingError) throw error;

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const show = () => setHiddenIds((prev) => prev.filter((id) => id !== target.id));
    setHiddenIds((prev) => [...prev, target.id]);
    setDeleteTarget(undefined);

    createToast({
      type: 'Success',
      message: '공고를 삭제했어요',
      action: {
        label: '실행 취소',
        onClick: show,
      },
      onExpire: () => deleteJob.mutate(target.id, { onError: show }),
    });
  };

  // 필터·검색으로 가려졌거나 삭제를 기다리는 공고도 순서를 지키도록 전체 목록에서 옮긴다.
  const handleReorder = (activeId: number, overId: number) => {
    const next = arrayMove(
      serverJobs,
      serverJobs.findIndex(({ id }) => id === activeId),
      serverJobs.findIndex(({ id }) => id === overId),
    );
    updateItems(next);
    updateOrder.mutate(next);
  };

  const getFilterCount = (status?: JobStatus) =>
    status ? jobs.filter((job) => job.status === status).length : jobs.length;

  const filterStatus = FILTERS.find((item) => item.value === filter)?.status;
  const keyword = searchQuery.toLowerCase();
  const visibleJobs = jobs
    .filter((job) => !filterStatus || job.status === filterStatus)
    .filter((job) => `${job.company} ${job.position}`.toLowerCase().includes(keyword))
    .toSorted((a, b) =>
      sortOrder === 'deadline' ? getDeadlineRank(a.dday) - getDeadlineRank(b.dday) : 0,
    );

  const JobView = viewMode === 'card' ? JobGrid : JobList;
  const JobViewSkeleton = viewMode === 'card' ? JobGridSkeleton : JobListSkeleton;
  const isEmpty = jobs.length === 0;

  return (
    <div className='flex flex-col gap-4 pb-22 lg:gap-6 lg:pb-6'>
      <DashboardHero jobs={jobs} name={profile?.name} isLoading={isLoading || isProfilePending} />

      {/* 오늘 날짜를 서버와 브라우저가 다르게 볼 수 있어 불러온 뒤에만 그린다. */}
      {isLoading ? <JobTimelineSkeleton /> : !isEmpty && <JobTimeline jobs={jobs} />}

      <div className='flex items-start gap-5 max-lg:flex-col max-lg:items-stretch max-lg:gap-4'>
        <div className='flex min-w-0 flex-1 flex-col gap-4 lg:gap-6'>
          <div className='flex items-center gap-4 max-lg:flex-col max-lg:items-stretch max-lg:gap-3 lg:flex-wrap'>
            <div className='hide-scrollbar flex flex-1 gap-2 max-lg:overflow-x-auto'>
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
              className='h-10 w-full lg:w-50 min-[1440px]:w-55'
            />
            <div className='flex shrink-0 justify-between lg:ml-auto lg:gap-4'>
              <SortToggle value={sortOrder} onChange={setSortOrder} />
              <ViewToggle
                value={viewMode}
                onChange={(value) => useViewModeStore.setState({ viewMode: value })}
              />
            </div>
          </div>
          {isLoading ? (
            <JobViewSkeleton />
          ) : visibleJobs.length > 0 ? (
            <JobView
              jobs={visibleJobs}
              isSortable={sortOrder === 'default'}
              onReorder={handleReorder}
              onDelete={setDeleteTarget}
            />
          ) : (
            <JobListEmpty
              isEmpty={isEmpty}
              filter={filter}
              hasQuery={!!keyword}
              onAdd={() => setIsAddOpen(true)}
            />
          )}
        </div>

        <aside className='flex w-68 shrink-0 flex-col gap-6.5 max-lg:hidden'>
          <Button
            size='m'
            icon={<Plus />}
            className='w-full h-10'
            onClick={() => setIsAddOpen(true)}
          >
            공고 추가
          </Button>
          <TodoPanel todos={todos} />
        </aside>
      </div>

      <MobileTodoButton todos={todos} />
      <MobileAddButton onClick={() => setIsAddOpen(true)} />

      <AddJobModal open={isAddOpen} onOpenChange={setIsAddOpen} />

      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(undefined)}
        type='Danger'
        title={`[${deleteTarget?.company}] ${deleteTarget?.position} 공고를 삭제할까요?`}
        description='공고에 작성한 자기소개서, 면접 질문, 회고도 함께 삭제되며, 복구할 수 없어요.'
        confirmLabel='삭제'
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};
