import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const createCoverLetterJobs = async (jobIds: number[]): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.post<CommonResponse<null>>('/cover-letters/jobs', {
    jobIds,
  });

  return data;
};
