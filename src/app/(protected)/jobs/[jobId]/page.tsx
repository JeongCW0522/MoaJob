import { JobDetailContainer } from '@/features/job-detail/components/JobDetailContainer';

// 공고 id 는 요청 때 정해져 미리 그릴 수 없으므로, 요청 시점에 헤더까지 한 번에 그린다.
export const instant = false;

const JobDetailPage = async ({ params }: PageProps<'/jobs/[jobId]'>) => {
  const { jobId } = await params;
  return <JobDetailContainer jobId={Number(jobId)} />;
};

export default JobDetailPage;
