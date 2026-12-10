import { axiosInstance } from '@/shared/lib/api';

export const deleteAccount = async (): Promise<void> => {
  await axiosInstance.delete('/me');
};
