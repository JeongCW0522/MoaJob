import type { ImportJobQuestionsRequest, ResponseBankQuestions } from '@/shared/types/questionBank';
import { axiosInstance } from '@/shared/lib/api';

export const importJobQuestions = async (
  request: ImportJobQuestionsRequest,
): Promise<ResponseBankQuestions> => {
  const { data } = await axiosInstance.post<ResponseBankQuestions>(
    '/bank/questions/import',
    request,
  );

  return data;
};
