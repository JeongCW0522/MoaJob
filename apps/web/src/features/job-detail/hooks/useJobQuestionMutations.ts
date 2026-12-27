import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createJobQuestion } from '@/features/job-detail/api/createJobQuestion';
import { deleteJobQuestion } from '@/features/job-detail/api/deleteJobQuestion';
import { updateJobQuestion } from '@/features/job-detail/api/updateJobQuestion';
import { updateJobQuestionOrder } from '@/features/job-detail/api/updateJobQuestionOrder';
import { createToast } from '@/shared/components/Toast/toastStore';
import type { JobQuestion, ResponseJobQuestions } from '@/shared/types/question';
import { getServerMessage } from '@/shared/utils/error';

export const useJobQuestionMutations = (jobId: number) => {
  const queryClient = useQueryClient();
  const queryKey = ['job-questions', jobId];

  const updateQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['postings'] });
    return queryClient.invalidateQueries({ queryKey });
  };
  const handleError = (fallback: string) => (error: Error) =>
    createToast({ type: 'Error', message: getServerMessage(error, fallback) });

  // id 가 없으면 새 질문이다.
  const saveQuestion = useMutation({
    mutationFn: ({ id, ...question }: Omit<JobQuestion, 'id'> & { id?: number }) =>
      id === undefined
        ? createJobQuestion(jobId, question)
        : updateJobQuestion(jobId, { ...question, id }),
    onSuccess: updateQueries,
    onError: handleError('질문을 저장하지 못했어요. 다시 시도해주세요'),
  });

  const deleteQuestion = useMutation({
    mutationFn: (questionId: number) => deleteJobQuestion(jobId, questionId),
    onSuccess: updateQueries,
    onError: handleError('질문을 삭제하지 못했어요. 다시 시도해주세요'),
  });

  // 놓은 자리에 바로 보이도록 화면을 먼저 바꾸고, 실패하면 서버 순서로 되돌린다.
  const updateOrder = useMutation({
    scope: { id: `job-question-order-${jobId}` },
    mutationFn: (questions: JobQuestion[]) =>
      updateJobQuestionOrder(
        jobId,
        questions.map(({ id }) => id),
      ),
    onMutate: (questions) => {
      void queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<ResponseJobQuestions>(
        queryKey,
        (prev) => prev && { ...prev, data: questions },
      );
    },
    // '공고에서 가져오기' 의 질문도 같은 순서로 보여 준다.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['postings'] });
    },
    onError: (error) => {
      handleError('순서를 바꾸지 못했어요. 다시 시도해주세요')(error);
      return updateQueries();
    },
  });

  return { saveQuestion, deleteQuestion, updateOrder };
};
