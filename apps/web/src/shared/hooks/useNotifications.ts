import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getNotifications } from '@/shared/api/getNotifications';
import { updateNotificationRead } from '@/shared/api/updateNotificationRead';
import { updateNotificationsRead } from '@/shared/api/updateNotificationsRead';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

const queryKey = ['notifications'];

export const useNotifications = () =>
  useQuery({
    queryKey,
    queryFn: getNotifications,
    select: (response) => response.data,
  });

// id 를 넘기면 그 알림만, 안 넘기면 모두 읽음으로 바꾼다.
export const useReadNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId?: number) =>
      notificationId === undefined
        ? updateNotificationsRead()
        : updateNotificationRead(notificationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '알림을 읽음으로 바꾸지 못했어요. 다시 시도해주세요'),
      }),
  });
};
