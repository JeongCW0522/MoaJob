import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const deleteJob = async (jobId: number): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.delete<CommonResponse<null>>(`/jobs/${jobId}`);

  return data;
};
