import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { deleteAccount } from '@/features/mypage/api/deleteAccount';
import { createToast } from '@/shared/components/Toast/toastStore';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';
import { getServerMessage } from '@/shared/utils/error';

export const useDeleteAccount = () => {
  const router = useRouter();
  const { deleteAccessToken, deletePolicyAgreed } = useLocalStorage();

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      deleteAccessToken();
      // 다시 가입할 때 약관 동의를 새로 받는다.
      deletePolicyAgreed();
      // 로그아웃과 달리 로그인 화면에 토스트를 남겨야 해서 새로 불러오지 않고 이동한다.
      router.replace('/login');
      createToast({
        type: 'Success',
        message: '탈퇴가 완료되었어요. 그동안 이용해주셔서 감사해요.',
      });
    },
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '탈퇴에 실패했어요. 다시 시도해주세요.'),
      }),
  });
};
