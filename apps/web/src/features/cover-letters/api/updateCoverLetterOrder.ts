import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const updateCoverLetterOrder = async (
  jobId: number,
  ids: number[],
): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.put<CommonResponse<null>>(
    `/jobs/${jobId}/cover-letters/order`,
    { ids },
  );

  return data;
};
