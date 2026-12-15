import type { CommonResponse } from '@/shared/types/commonResponse';
import { axiosInstance } from '@/shared/lib/api';

export const deleteBankCategory = async (categoryId: number): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.delete<CommonResponse<null>>(
    `/bank/categories/${categoryId}`,
  );

  return data;
};
