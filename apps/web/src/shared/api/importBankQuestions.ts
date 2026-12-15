import type { ImportBankQuestionsRequest, ResponseJobQuestions } from '@/shared/types/question';
import { axiosInstance } from '@/shared/lib/api';

export const importBankQuestions = async ({
  jobId,
  ...request
}: ImportBankQuestionsRequest): Promise<ResponseJobQuestions> => {
  const { data } = await axiosInstance.post<ResponseJobQuestions>(
    `/jobs/${jobId}/questions/import`,
    request,
  );

  return data;
};
