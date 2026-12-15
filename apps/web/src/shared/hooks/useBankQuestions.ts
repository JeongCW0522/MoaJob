import { useQuery } from '@tanstack/react-query';
import { getBankQuestions } from '@/shared/api/getBankQuestions';

export const useBankQuestions = () =>
  useQuery({
    queryKey: ['bank', 'questions'],
    queryFn: getBankQuestions,
    select: (response) => response.data,
  });
