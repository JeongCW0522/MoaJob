import type { JobQuestion, ResponseJobQuestion } from '@/shared/types/question';
import { axiosInstance } from '@/shared/lib/api';

export const createJobQuestion = async (
  jobId: number,
  question: Omit<JobQuestion, 'id'>,
): Promise<ResponseJobQuestion> => {
  const { data } = await axiosInstance.post<ResponseJobQuestion>(
    `/jobs/${jobId}/questions`,
    question,
  );

  return data;
};
