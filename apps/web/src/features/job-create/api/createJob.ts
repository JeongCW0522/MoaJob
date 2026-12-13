import type { CreateJobRequest, ResponseCreateJob } from '@/features/job-create/types/jobCreate';
import { axiosInstance } from '@/shared/lib/api';

export const createJob = async (request: CreateJobRequest): Promise<ResponseCreateJob> => {
  const { data } = await axiosInstance.post<ResponseCreateJob>('/jobs', request);

  return data;
};
