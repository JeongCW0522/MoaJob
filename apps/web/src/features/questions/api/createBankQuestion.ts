import type { BankQuestion, ResponseBankQuestion } from '@/shared/types/questionBank';
import { axiosInstance } from '@/shared/lib/api';

export const createBankQuestion = async (
  question: Omit<BankQuestion, 'id'>,
): Promise<ResponseBankQuestion> => {
  const { data } = await axiosInstance.post<ResponseBankQuestion>('/bank/questions', question);

  return data;
};
