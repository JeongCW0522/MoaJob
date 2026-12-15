import type { ResponseBankCategory } from '@/shared/types/questionBank';
import { axiosInstance } from '@/shared/lib/api';

export const createBankCategory = async (name: string): Promise<ResponseBankCategory> => {
  const { data } = await axiosInstance.post<ResponseBankCategory>('/bank/categories', { name });

  return data;
};
