import type { CommonResponse } from '@/shared/types/commonResponse';
import { axiosInstance } from '@/shared/lib/api';

export const deleteBankQuestion = async (questionId: number): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.delete<CommonResponse<null>>(
    `/bank/questions/${questionId}`,
  );

  return data;
};
