import { JobRow } from '@/features/dash/components/list/JobRow';
import { SortableList } from '@/shared/components/SortableList/SortableList';
import type { Job } from '@/shared/types/job';

interface JobListProps {
  jobs: Job[];
  // 마감 임박순에서는 순서를 바꿀 수 없어 손잡이를 숨긴다.
  isSortable: boolean;
  onReorder: (activeId: number, overId: number) => void;
  onDelete: (job: Job) => void;
}

// Figma Composite > JobList (JobListHeader + JobRow). 모바일에서는 같은 요소를 order 로 다시 놓아 JobCard 모양으로 만든다.
export const JobList = ({ jobs, isSortable, onReorder, onDelete }: JobListProps) => {
  return (
    <section
      aria-label='공고 목록'
      className='overflow-hidden rounded-[16px] bg-surface-card shadow-sm border border-default'
    >
      <div
        aria-hidden='true'
        className='flex h-10 items-center gap-3 max-lg:hidden bg-primary-100 px-4 typo-small-medium text-neutral-subtle'
      >
        {isSortable && <span className='w-5' />}
        <span className='flex-1'>회사 / 포지션</span>
        <span className='w-24'>출처</span>
        <span className='w-20'>고용 형태</span>
        <span className='w-30'>마감일</span>
        <span className='w-24'>상태</span>
        <span className='w-8 text-center'>링크</span>
        <span className='w-9' />
      </div>

      <SortableList itemLabel='공고를' ids={jobs.map(({ id }) => id)} onReorder={onReorder}>
        {jobs.map((job) => (
          <JobRow key={job.id} job={job} isSortable={isSortable} onDelete={onDelete} />
        ))}
      </SortableList>
    </section>
  );
};
