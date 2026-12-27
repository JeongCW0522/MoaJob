import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBankCategory } from '@/features/questions/api/createBankCategory';
import { deleteBankCategory } from '@/features/questions/api/deleteBankCategory';
import { updateBankCategory } from '@/features/questions/api/updateBankCategory';
import { updateBankCategoryOrder } from '@/features/questions/api/updateBankCategoryOrder';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

export const useBankCategoryMutations = () => {
  const queryClient = useQueryClient();

  const handleError = (fallback: string) => (error: Error) =>
    createToast({ type: 'Error', message: getServerMessage(error, fallback) });

  // id 가 없으면 새 카테고리다.
  const saveCategory = useMutation({
    mutationFn: ({ id, name }: { id?: number; name: string }) =>
      id === undefined ? createBankCategory(name) : updateBankCategory({ id, name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank', 'categories'] }),
    onError: handleError('카테고리를 저장하지 못했어요. 다시 시도해주세요'),
  });

  // 안의 질문도 같이 지워져 질문 목록까지 다시 부른다.
  const deleteCategory = useMutation({
    mutationFn: deleteBankCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['me'] });
      return queryClient.invalidateQueries({ queryKey: ['bank'] });
    },
    onError: handleError('카테고리를 삭제하지 못했어요. 다시 시도해주세요'),
  });

  const updateOrder = useMutation({
    mutationFn: updateBankCategoryOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank', 'categories'] }),
    onError: handleError('순서를 바꾸지 못했어요. 다시 시도해주세요'),
  });

  return { saveCategory, deleteCategory, updateOrder };
};
