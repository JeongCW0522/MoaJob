import type { BankCategory, ResponseBankCategory } from '@/shared/types/questionBank';
import { axiosInstance } from '@/shared/lib/api';

export const updateBankCategory = async ({
  id,
  name,
}: BankCategory): Promise<ResponseBankCategory> => {
  const { data } = await axiosInstance.patch<ResponseBankCategory>(`/bank/categories/${id}`, {
    name,
  });

  return data;
};
