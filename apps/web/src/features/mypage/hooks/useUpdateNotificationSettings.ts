import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateNotificationSettings } from '@/features/mypage/api/updateNotificationSettings';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

export const useUpdateNotificationSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateNotificationSettings,
    // 다시 받을 때까지 isPending 을 유지해야 스위치가 이전 값으로 잠깐 돌아가지 않는다.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notification-settings'] }),
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '알림 설정을 바꾸지 못했어요. 다시 시도해주세요.'),
      }),
  });
};
