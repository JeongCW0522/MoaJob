import { axiosInstance } from '@/shared/lib/api';
import type { ResponseMyProfile } from '@/shared/types/myProfile';

export const getMyProfile = async (): Promise<ResponseMyProfile> => {
  const { data } = await axiosInstance.get<ResponseMyProfile>('/me');

  return data;
};
