import type { ResponseTodos } from '@/features/dash/types/todo';
import { axiosInstance } from '@/shared/lib/api';

export const getTodos = async (): Promise<ResponseTodos> => {
  const { data } = await axiosInstance.get<ResponseTodos>('/todos');

  return data;
};
