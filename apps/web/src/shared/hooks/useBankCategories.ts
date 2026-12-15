import { useQuery } from '@tanstack/react-query';
import { getBankCategories } from '@/shared/api/getBankCategories';

export const useBankCategories = () =>
  useQuery({
    queryKey: ['bank', 'categories'],
    queryFn: getBankCategories,
    select: (response) => response.data,
  });
