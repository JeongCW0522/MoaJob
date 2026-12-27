import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteJob } from '@/shared/api/deleteJob';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

// 대시보드는 토스트가 사라진 뒤에 부르므로 화면을 떠났어도 에러를 알리도록 훅에서 토스트를 띄운다.
export const useDeleteJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteJob,
    onSuccess: (_, jobId) => {
      // 지운 공고를 캐시로 보여 주지 않게 한다. 열려 있는 상세 화면이 404 를 받지 않도록 바로 부르지는 않는다.
      void queryClient.invalidateQueries({ queryKey: ['job', jobId], refetchType: 'none' });
      for (const key of ['todos', 'postings', 'notifications', 'me']) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
      return queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '공고를 삭제하지 못했어요. 다시 시도해주세요'),
      }),
  });
};
