import type { CommonResponse } from '@/shared/types/commonResponse';
import { axiosInstance } from '@/shared/lib/api';

export const updateBankQuestionOrder = async (ids: number[]): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.put<CommonResponse<null>>('/bank/questions/order', { ids });

  return data;
};
