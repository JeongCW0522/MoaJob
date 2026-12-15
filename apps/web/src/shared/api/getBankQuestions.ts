import type { ResponseBankQuestions } from '@/shared/types/questionBank';
import { axiosInstance } from '@/shared/lib/api';

export const getBankQuestions = async (): Promise<ResponseBankQuestions> => {
  const { data } = await axiosInstance.get<ResponseBankQuestions>('/bank/questions');

  return data;
};
