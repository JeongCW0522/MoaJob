import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const deleteCoverLetter = async (
  jobId: number,
  coverLetterId: number,
): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.delete<CommonResponse<null>>(
    `/jobs/${jobId}/cover-letters/${coverLetterId}`,
  );

  return data;
};
