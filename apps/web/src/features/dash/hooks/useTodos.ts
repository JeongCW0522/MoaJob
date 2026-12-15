import { useQuery } from '@tanstack/react-query';
import { getTodos } from '@/features/dash/api/getTodos';

export const useTodos = () =>
  useQuery({
    queryKey: ['todos'],
    queryFn: getTodos,
    select: (response) => response.data,
  });
