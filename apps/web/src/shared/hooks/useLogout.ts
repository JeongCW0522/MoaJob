import { useMutation } from '@tanstack/react-query';
import { logout } from '@/shared/api/logout';
import { createToast } from '@/shared/components/Toast/toastStore';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';
import { getServerMessage } from '@/shared/utils/error';

export const useLogout = () => {
  const { deleteAccessToken } = useLocalStorage();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      deleteAccessToken();
      // 다음 사용자에게 이전 정보가 보이지 않게 쿼리 캐시까지 비우도록 새로 불러온다.
      window.location.replace('/login');
    },
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '로그아웃에 실패했어요. 다시 시도해주세요'),
      }),
  });
};
