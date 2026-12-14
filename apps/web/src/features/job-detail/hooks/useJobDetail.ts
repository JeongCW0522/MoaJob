import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { getJobDetail } from '@/features/job-detail/api/getJobDetail';

export const getIsNotFound = (error: Error) =>
  isAxiosError(error) && error.response?.status === 404;

// 목록의 ['jobs'] 와 키를 나눈다. 삭제 뒤 목록을 invalidate 할 때 지운 공고를 다시 부르지 않게 하려고.
export const useJobDetail = (jobId: number) =>
  useQuery({
    queryKey: ['job', jobId],
    queryFn: () => getJobDetail(jobId),
    select: (response) => response.data,
    // 없는 공고는 다시 불러도 없으므로 바로 '삭제된 공고' 화면을 보여 준다.
    retry: (count, error) => !getIsNotFound(error) && count < 3,
  });
