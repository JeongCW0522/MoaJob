'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { PostingItem } from '@/features/questions/components/posting/PostingItem';
import { PostingQuestionItem } from '@/features/questions/components/posting/PostingQuestionItem';
import { usePostings } from '@/features/questions/hooks/usePostings';
import { Button } from '@/shared/components/Button/Button';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import { Select } from '@/shared/components/Select/Select';
import { SelectAllCheckbox } from '@/shared/components/SelectAllCheckbox/SelectAllCheckbox';
import { createToast } from '@/shared/components/Toast/toastStore';
import { useImportJobQuestions } from '@/shared/hooks/useImportJobQuestions';
import type { BankCategory } from '@/shared/types/questionBank';

interface ImportFromPostingFormProps {
  categories: BankCategory[];
  defaultCategoryId: number;
  onImported: (categoryId: number) => void;
}

// 모달이 닫히면 함께 사라져 선택한 질문이 처음 상태로 돌아간다.
export const ImportFromPostingForm = ({
  categories,
  defaultCategoryId,
  onImported,
}: ImportFromPostingFormProps) => {
  const { data: postings = [] } = usePostings();
  const importQuestions = useImportJobQuestions();
  const [postingId, setPostingId] = useState<number>();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [categoryId, setCategoryId] = useState(String(defaultCategoryId));
  // 고르기 전에는 첫 공고를 보여 준다.
  const posting = postings.find((item) => item.id === postingId) ?? postings[0];

  const updateSelected = (id: number, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));

  const handleImport = () =>
    importQuestions.mutate(
      { jobQuestionIds: selectedIds, categoryId: Number(categoryId) },
      {
        onSuccess: ({ data }) => {
          const name = categories.find((item) => String(item.id) === categoryId)?.name;
          createToast({
            type: 'Success',
            message: `질문 ${data.length}개를 ‘${name}’에 가져왔어요`,
          });
          onImported(Number(categoryId));
        },
      },
    );

  return (
    <>
      <div className='flex h-72.5 pt-3 max-lg:h-99.25 max-lg:min-h-0 max-lg:flex-col max-lg:gap-3'>
        <ul className='flex w-65 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-subtle pt-3 pr-3 pb-4 pl-4 max-lg:w-full max-lg:flex-row max-lg:gap-2 max-lg:overflow-x-auto max-lg:border-0 max-lg:[scrollbar-width:none] max-lg:px-4 max-lg:py-0'>
          {postings.map((item) => (
            <li key={item.id} className='max-lg:w-47.5 max-lg:shrink-0'>
              <PostingItem
                posting={item}
                isActive={item.id === posting?.id}
                onClick={() => setPostingId(item.id)}
              />
            </li>
          ))}
        </ul>
        <div className='flex min-w-0 flex-1 flex-col gap-2 pt-3 pr-6 pb-4 pl-4 max-lg:min-h-0 max-lg:px-4 max-lg:pt-0'>
          <SelectAllCheckbox
            ids={posting?.questions.map(({ id }) => id) ?? []}
            selectedIds={selectedIds}
            onSelectedIdsChange={setSelectedIds}
          />
          <ul className='flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto'>
            {posting?.questions.map((question) => (
              <PostingQuestionItem
                key={question.id}
                question={question}
                checked={selectedIds.includes(question.id)}
                onCheckedChange={(checked) => updateSelected(question.id, checked)}
              />
            ))}
          </ul>
        </div>
      </div>
      <ModalFooter
        left={
          <div className='flex items-center gap-2'>
            <span className='typo-caption-medium text-neutral-subtle'>저장할 카테고리</span>
            <Select
              aria-label='저장할 카테고리'
              options={categories.map((category) => ({
                value: String(category.id),
                label: category.name,
              }))}
              value={categoryId}
              onValueChange={setCategoryId}
              className='w-40'
            />
            <span className='typo-caption-medium text-primary-default'>
              {selectedIds.length}개 선택됨
            </span>
          </div>
        }
      >
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button
          disabled={selectedIds.length === 0 || importQuestions.isPending}
          onClick={handleImport}
        >
          {selectedIds.length}개 가져오기
        </Button>
      </ModalFooter>
    </>
  );
};
