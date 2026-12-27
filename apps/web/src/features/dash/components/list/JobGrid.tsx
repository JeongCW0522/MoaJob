import { JobGridCard } from '@/features/dash/components/list/JobGridCard';
import { SortableList } from '@/shared/components/SortableList/SortableList';
import type { Job } from '@/shared/types/job';

interface JobGridProps {
  jobs: Job[];
  // 마감 임박순에서는 순서를 바꿀 수 없어 손잡이를 숨긴다.
  isSortable: boolean;
  onReorder: (activeId: number, overId: number) => void;
  onDelete: (job: Job) => void;
}

// Figma Screens > 대시보드 보기 전환 > 카드 보기. 웹은 1440px 에서 3열이고 좁아지면 열을 줄인다.
export const JobGrid = ({ jobs, isSortable, onReorder, onDelete }: JobGridProps) => {
  return (
    <section aria-label='공고 목록'>
      <SortableList
        itemLabel='공고를'
        isGrid
        ids={jobs.map(({ id }) => id)}
        onReorder={onReorder}
        className='grid grid-cols-2 gap-3 lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))] lg:gap-4'
      >
        {jobs.map((job) => (
          <JobGridCard key={job.id} job={job} isSortable={isSortable} onDelete={onDelete} />
        ))}
      </SortableList>
    </section>
  );
};
