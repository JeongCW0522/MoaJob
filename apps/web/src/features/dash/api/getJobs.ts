import type { ResponseJobs } from '@/features/dash/types/job';
import { axiosInstance } from '@/shared/lib/api';

// 필터 탭 개수를 세려면 전체 목록이 필요해 필터 없이 부르고, 필터·검색·정렬은 화면에서 한다.
export const getJobs = async (): Promise<ResponseJobs> => {
  const { data } = await axiosInstance.get<ResponseJobs>('/jobs');

  return data;
};
