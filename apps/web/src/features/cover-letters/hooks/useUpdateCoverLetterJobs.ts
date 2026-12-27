import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateCoverLetterJobs } from '@/features/cover-letters/api/updateCoverLetterJobs';
import { COVER_LETTER_JOBS_KEY } from '@/features/cover-letters/hooks/useCoverLetterJobs';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

// 지원 전인 공고를 자기소개서 목록에 추가하거나 목록에서 뺀다.
export const useUpdateCoverLetterJobs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCoverLetterJobs,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: COVER_LETTER_JOBS_KEY }),
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '공고 목록을 저장하지 못했어요. 다시 시도해주세요'),
      }),
  });
};
