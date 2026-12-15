import type { JobQuestion, ResponseJobQuestion } from '@/shared/types/question';
import { axiosInstance } from '@/shared/lib/api';

export const updateJobQuestion = async (
  jobId: number,
  { id, ...question }: JobQuestion,
): Promise<ResponseJobQuestion> => {
  const { data } = await axiosInstance.patch<ResponseJobQuestion>(
    `/jobs/${jobId}/questions/${id}`,
    question,
  );

  return data;
};
