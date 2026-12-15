import { useQuery } from '@tanstack/react-query';
import { getPostings } from '@/features/questions/api/getPostings';

export const usePostings = () =>
  useQuery({
    queryKey: ['postings'],
    queryFn: getPostings,
    select: (response) => response.data,
  });
