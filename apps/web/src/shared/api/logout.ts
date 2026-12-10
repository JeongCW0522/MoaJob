import { axiosInstance } from '@/shared/lib/api';

export const logout = async (): Promise<void> => {
  await axiosInstance.post('/auth/logout');
};
