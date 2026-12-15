import type { ResponseJobQuestions } from '@/shared/types/question';
import { axiosInstance } from '@/shared/lib/api';

export const getJobQuestions = async (jobId: number): Promise<ResponseJobQuestions> => {
  const { data } = await axiosInstance.get<ResponseJobQuestions>(`/jobs/${jobId}/questions`);

  return data;
};
