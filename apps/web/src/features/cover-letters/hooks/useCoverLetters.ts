import { useQuery } from '@tanstack/react-query';
import { getCoverLetters } from '@/features/cover-letters/api/getCoverLetters';

export const useCoverLetters = (jobId: number) =>
  useQuery({
    queryKey: ['cover-letters', jobId],
    queryFn: () => getCoverLetters(jobId),
    select: (response) => response.data,
  });
