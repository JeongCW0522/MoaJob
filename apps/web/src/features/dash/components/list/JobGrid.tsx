import { JobGridCard } from '@/features/dash/components/list/JobGridCard';
import type { Job } from '@/shared/types/job';

interface JobGridProps {
  jobs: Job[];
  onDelete: (job: Job) => void;
}

// Figma Screens > 대시보드 보기 전환 > 카드 보기. 웹은 1440px 에서 3열이고 좁아지면 열을 줄인다.
export const JobGrid = ({ jobs, onDelete }: JobGridProps) => {
  return (
    <ul
      aria-label='공고 목록'
      className='grid grid-cols-2 gap-3 lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))] lg:gap-4'
    >
      {jobs.map((job) => (
        <JobGridCard key={job.id} job={job} onDelete={onDelete} />
      ))}
    </ul>
  );
};
