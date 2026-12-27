import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateJobOrder } from '@/features/dash/api/updateJobOrder';
import { createToast } from '@/shared/components/Toast/toastStore';
import type { Job, ResponseJobs } from '@/shared/types/job';
import { getServerMessage } from '@/shared/utils/error';

const queryKey = ['jobs'];

// 놓은 자리에 바로 보이도록 화면을 먼저 바꾸고, 실패하면 서버 순서로 되돌린다.
export const useUpdateJobOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: 'job-order' },
    mutationFn: (jobs: Job[]) => updateJobOrder(jobs.map(({ id }) => id)),
    onMutate: (jobs) => {
      void queryClient.cancelQueries({ queryKey, exact: true });
      queryClient.setQueryData<ResponseJobs>(queryKey, (prev) => prev && { ...prev, data: jobs });
    },
    // 자기소개서와 '공고에서 가져오기' 의 공고도 같은 순서로 보여 준다.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs', 'cover-letters'] });
      void queryClient.invalidateQueries({ queryKey: ['postings'] });
    },
    onError: (error) => {
      createToast({
        type: 'Error',
        message: getServerMessage(error, '순서를 바꾸지 못했어요. 다시 시도해주세요'),
      });
      return queryClient.invalidateQueries({ queryKey, exact: true });
    },
  });
};
