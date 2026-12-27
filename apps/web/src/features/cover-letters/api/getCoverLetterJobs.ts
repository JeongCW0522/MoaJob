import type { ResponseCoverLetterJobs } from '@/features/cover-letters/types/coverLetters';
import { axiosInstance } from '@/shared/lib/api';

export const getCoverLetterJobs = async (): Promise<ResponseCoverLetterJobs> => {
  const { data } = await axiosInstance.get<ResponseCoverLetterJobs>('/cover-letters');

  return data;
};
