import type { CommonResponse } from '@/shared/types/commonResponse';
import { axiosInstance } from '@/shared/lib/api';

export const updateJobQuestionOrder = async (
  jobId: number,
  ids: number[],
): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.put<CommonResponse<null>>(`/jobs/${jobId}/questions/order`, {
    ids,
  });

  return data;
};
