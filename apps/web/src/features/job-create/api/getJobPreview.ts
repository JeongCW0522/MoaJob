import type { ResponseJobPreview } from '@/features/job-create/types/jobCreate';
import { axiosInstance } from '@/shared/lib/api';

export const getJobPreview = async (url: string): Promise<ResponseJobPreview> => {
  const { data } = await axiosInstance.post<ResponseJobPreview>('/jobs/preview', { url });

  return data;
};
