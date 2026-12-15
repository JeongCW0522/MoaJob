import type { CommonResponse } from '@/shared/types/commonResponse';
import { axiosInstance } from '@/shared/lib/api';

export const deleteJobQuestion = async (
  jobId: number,
  questionId: number,
): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.delete<CommonResponse<null>>(
    `/jobs/${jobId}/questions/${questionId}`,
  );

  return data;
};
