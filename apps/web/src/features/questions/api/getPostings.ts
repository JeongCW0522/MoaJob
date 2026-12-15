import type { ResponsePostings } from '@/features/questions/types/questions';
import { axiosInstance } from '@/shared/lib/api';

export const getPostings = async (): Promise<ResponsePostings> => {
  const { data } = await axiosInstance.get<ResponsePostings>('/jobs/questions');

  return data;
};
