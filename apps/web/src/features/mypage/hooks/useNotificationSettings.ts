import { useQuery } from '@tanstack/react-query';
import { getNotificationSettings } from '@/features/mypage/api/getNotificationSettings';

export const useNotificationSettings = () =>
  useQuery({
    queryKey: ['notification-settings'],
    queryFn: getNotificationSettings,
    select: (response) => response.data,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
