import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBankQuestion } from '@/features/questions/api/createBankQuestion';
import { deleteBankQuestion } from '@/features/questions/api/deleteBankQuestion';
import { updateBankQuestion } from '@/features/questions/api/updateBankQuestion';
import { updateBankQuestionOrder } from '@/features/questions/api/updateBankQuestionOrder';
import { createToast } from '@/shared/components/Toast/toastStore';
import type { BankQuestion, ResponseBankQuestions } from '@/shared/types/questionBank';
import { getServerMessage } from '@/shared/utils/error';

const queryKey = ['bank', 'questions'];

export const useBankQuestionMutations = () => {
  const queryClient = useQueryClient();

  const updateQueries = () => {
    // 마이페이지의 질문 수
    void queryClient.invalidateQueries({ queryKey: ['me'] });
    return queryClient.invalidateQueries({ queryKey });
  };
  const handleError = (fallback: string) => (error: Error) =>
    createToast({ type: 'Error', message: getServerMessage(error, fallback) });

  // id 가 없으면 새 질문이다.
  const saveQuestion = useMutation({
    mutationFn: ({ id, ...question }: Omit<BankQuestion, 'id'> & { id?: number }) =>
      id === undefined ? createBankQuestion(question) : updateBankQuestion({ ...question, id }),
    onSuccess: updateQueries,
    onError: handleError('질문을 저장하지 못했어요. 다시 시도해주세요'),
  });

  const deleteQuestion = useMutation({
    mutationFn: deleteBankQuestion,
    onSuccess: updateQueries,
    onError: handleError('질문을 삭제하지 못했어요. 다시 시도해주세요'),
  });

  // 놓은 자리에 바로 보이도록 화면을 먼저 바꾸고, 실패하면 서버 순서로 되돌린다.
  const updateOrder = useMutation({
    scope: { id: 'bank-question-order' },
    mutationFn: (questions: BankQuestion[]) =>
      updateBankQuestionOrder(questions.map(({ id }) => id)),
    onMutate: (questions) => {
      void queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<ResponseBankQuestions>(
        queryKey,
        (prev) => prev && { ...prev, data: questions },
      );
    },
    onError: (error) => {
      handleError('순서를 바꾸지 못했어요. 다시 시도해주세요')(error);
      return updateQueries();
    },
  });

  return { saveQuestion, deleteQuestion, updateOrder };
};
