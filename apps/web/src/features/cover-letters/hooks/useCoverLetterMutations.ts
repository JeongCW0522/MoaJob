import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createCoverLetter } from '@/features/cover-letters/api/createCoverLetter';
import { deleteCoverLetter } from '@/features/cover-letters/api/deleteCoverLetter';
import { updateCoverLetter } from '@/features/cover-letters/api/updateCoverLetter';
import { updateCoverLetterOrder } from '@/features/cover-letters/api/updateCoverLetterOrder';
import { COVER_LETTER_JOBS_KEY } from '@/features/cover-letters/hooks/useCoverLetterJobs';
import type {
  CoverLetter,
  CoverLetterDraft,
  ResponseCoverLetters,
} from '@/features/cover-letters/types/coverLetters';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

export const useCoverLetterMutations = (jobId: number) => {
  const queryClient = useQueryClient();
  const queryKey = ['cover-letters', jobId];

  const updateQueries = () => {
    // 공고 목록의 문항 수
    void queryClient.invalidateQueries({ queryKey: COVER_LETTER_JOBS_KEY });
    return queryClient.invalidateQueries({ queryKey });
  };
  const handleError = (fallback: string) => (error: Error) =>
    createToast({ type: 'Error', message: getServerMessage(error, fallback) });

  // id 가 없으면 새 문항이다.
  const saveCoverLetter = useMutation({
    mutationFn: ({ id, ...draft }: CoverLetterDraft & { id?: number }) =>
      id === undefined
        ? createCoverLetter(jobId, draft)
        : updateCoverLetter(jobId, { ...draft, id }),
    onSuccess: updateQueries,
    onError: handleError('문항을 저장하지 못했어요. 다시 시도해주세요'),
  });

  const removeCoverLetter = useMutation({
    mutationFn: (coverLetterId: number) => deleteCoverLetter(jobId, coverLetterId),
    onSuccess: updateQueries,
    onError: handleError('문항을 삭제하지 못했어요. 다시 시도해주세요'),
  });

  // 놓은 자리에 바로 보이도록 화면을 먼저 바꾸고, 실패하면 서버 순서로 되돌린다.
  const updateOrder = useMutation({
    scope: { id: `cover-letter-order-${jobId}` },
    mutationFn: (coverLetters: CoverLetter[]) =>
      updateCoverLetterOrder(
        jobId,
        coverLetters.map(({ id }) => id),
      ),
    onMutate: (coverLetters) => {
      void queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<ResponseCoverLetters>(
        queryKey,
        (prev) => prev && { ...prev, data: coverLetters },
      );
    },
    onError: (error) => {
      handleError('순서를 바꾸지 못했어요. 다시 시도해주세요')(error);
      return updateQueries();
    },
  });

  return { saveCoverLetter, removeCoverLetter, updateOrder };
};
