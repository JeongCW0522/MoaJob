import { useQuery } from '@tanstack/react-query';
import { getJobs } from '@/features/dash/api/getJobs';

export const useJobs = () =>
  useQuery({
    queryKey: ['jobs'],
    queryFn: getJobs,
    select: (response) => response.data,
  });
