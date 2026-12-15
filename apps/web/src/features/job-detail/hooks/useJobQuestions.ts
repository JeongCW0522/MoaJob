import { useQuery } from '@tanstack/react-query';
import { getJobQuestions } from '@/features/job-detail/api/getJobQuestions';

export const useJobQuestions = (jobId: number) =>
  useQuery({
    queryKey: ['job-questions', jobId],
    queryFn: () => getJobQuestions(jobId),
    select: (response) => response.data,
  });
