import { useQuery } from '@tanstack/react-query';
import { getCoverLetterJobs } from '@/features/cover-letters/api/getCoverLetterJobs';

// 공고를 추가·수정·삭제하면 ['jobs'] 를 invalidate 하므로, 그 아래에 두어 함께 다시 불러온다.
export const COVER_LETTER_JOBS_KEY = ['jobs', 'cover-letters'];

export const useCoverLetterJobs = () =>
  useQuery({
    queryKey: COVER_LETTER_JOBS_KEY,
    queryFn: getCoverLetterJobs,
    select: (response) => response.data,
  });
