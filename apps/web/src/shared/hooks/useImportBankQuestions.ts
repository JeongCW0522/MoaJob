import { useMutation, useQueryClient } from '@tanstack/react-query';
import { importBankQuestions } from '@/shared/api/importBankQuestions';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

// 질문 은행 → 공고
export const useImportBankQuestions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: importBankQuestions,
    onSuccess: (_, { jobId }) => {
      void queryClient.invalidateQueries({ queryKey: ['postings'] });
      return queryClient.invalidateQueries({ queryKey: ['job-questions', jobId] });
    },
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '질문을 가져오지 못했어요. 다시 시도해주세요'),
      }),
  });
};
