import type { BankQuestion, ResponseBankQuestion } from '@/shared/types/questionBank';
import { axiosInstance } from '@/shared/lib/api';

export const updateBankQuestion = async ({
  id,
  ...question
}: BankQuestion): Promise<ResponseBankQuestion> => {
  const { data } = await axiosInstance.patch<ResponseBankQuestion>(
    `/bank/questions/${id}`,
    question,
  );

  return data;
};
