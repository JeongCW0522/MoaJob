import type { ResponseBankCategories } from '@/shared/types/questionBank';
import { axiosInstance } from '@/shared/lib/api';

export const getBankCategories = async (): Promise<ResponseBankCategories> => {
  const { data } = await axiosInstance.get<ResponseBankCategories>('/bank/categories');

  return data;
};
