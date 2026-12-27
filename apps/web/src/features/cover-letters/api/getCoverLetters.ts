import type { ResponseCoverLetters } from '@/features/cover-letters/types/coverLetters';
import { axiosInstance } from '@/shared/lib/api';

export const getCoverLetters = async (jobId: number): Promise<ResponseCoverLetters> => {
  const { data } = await axiosInstance.get<ResponseCoverLetters>(`/jobs/${jobId}/cover-letters`);

  return data;
};
