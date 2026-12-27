import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const updateJobOrder = async (ids: number[]): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.put<CommonResponse<null>>('/jobs/order', { ids });

  return data;
};
