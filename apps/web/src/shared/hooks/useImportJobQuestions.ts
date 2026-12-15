import { useMutation, useQueryClient } from '@tanstack/react-query';
import { importJobQuestions } from '@/shared/api/importJobQuestions';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

// 공고 → 질문 은행
export const useImportJobQuestions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: importJobQuestions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['me'] });
      return queryClient.invalidateQueries({ queryKey: ['bank'] });
    },
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '질문을 저장하지 못했어요. 다시 시도해주세요'),
      }),
  });
};
