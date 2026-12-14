import type { ResponseJobDetail } from '@/features/job-detail/types/jobDetail';
import { axiosInstance } from '@/shared/lib/api';

export const getJobDetail = async (jobId: number): Promise<ResponseJobDetail> => {
  const { data } = await axiosInstance.get<ResponseJobDetail>(`/jobs/${jobId}`);

  return data;
};
