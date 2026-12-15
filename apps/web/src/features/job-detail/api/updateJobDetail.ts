import type { JobDetailUpdate, ResponseJobDetail } from '@/features/job-detail/types/jobDetail';
import { axiosInstance } from '@/shared/lib/api';

const requestUpdate = (jobId: number, update: JobDetailUpdate) => {
  if ('stages' in update) {
    return axiosInstance.patch<ResponseJobDetail>(`/jobs/${jobId}/stages`, update.stages);
  }
  if ('retrospect' in update) {
    return axiosInstance.put<ResponseJobDetail>(`/jobs/${jobId}/retrospect`, update);
  }
  return axiosInstance.patch<ResponseJobDetail>(`/jobs/${jobId}`, update.info);
};

export const updateJobDetail = async (
  jobId: number,
  update: JobDetailUpdate,
): Promise<ResponseJobDetail> => {
  const { data } = await requestUpdate(jobId, update);

  return data;
};
