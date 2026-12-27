import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const updateBankCategoryOrder = async (ids: number[]): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.put<CommonResponse<null>>('/bank/categories/order', { ids });

  return data;
};
