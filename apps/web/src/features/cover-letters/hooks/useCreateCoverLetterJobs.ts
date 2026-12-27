import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createCoverLetterJobs } from '@/features/cover-letters/api/createCoverLetterJobs';
import { COVER_LETTER_JOBS_KEY } from '@/features/cover-letters/hooks/useCoverLetterJobs';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

// 지원 전인 공고를 자기소개서 목록에 직접 추가한다.
export const useCreateCoverLetterJobs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCoverLetterJobs,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: COVER_LETTER_JOBS_KEY }),
    onError: (error) =>
      createToast({
        type: 'Error',
        message: getServerMessage(error, '공고를 추가하지 못했어요. 다시 시도해주세요'),
      }),
  });
};
