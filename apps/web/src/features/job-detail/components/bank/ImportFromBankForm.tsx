'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search } from 'lucide-react';
import { BankQuestionItem } from '@/features/job-detail/components/bank/BankQuestionItem';
import { Button } from '@/shared/components/Button/Button';
import { CategoryItem } from '@/shared/components/CategoryItem/CategoryItem';
import { CategoryTabs } from '@/shared/components/CategoryTabs/CategoryTabs';
import { Input } from '@/shared/components/Input/Input';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import { Select } from '@/shared/components/Select/Select';
import { SelectAllCheckbox } from '@/shared/components/SelectAllCheckbox/SelectAllCheckbox';
import { createToast } from '@/shared/components/Toast/toastStore';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import { useBankCategories } from '@/shared/hooks/useBankCategories';
import { useBankQuestions } from '@/shared/hooks/useBankQuestions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useImportBankQuestions } from '@/shared/hooks/useImportBankQuestions';
import type { QuestionCategory } from '@/shared/types/question';

interface ImportFromBankFormProps {
  jobId: number;
  onClose: () => void;
}

// 모달이 닫히면 함께 사라져 선택한 질문이 처음 상태로 돌아간다.
export const ImportFromBankForm = ({ jobId, onClose }: ImportFromBankFormProps) => {
  const { data: categories = [] } = useBankCategories();
  const { data: questions = [] } = useBankQuestions();
  const importQuestions = useImportBankQuestions();
  const [categoryId, setCategoryId] = useState<number>();
  const [query, setQuery] = useState('');
  const searchQuery = useDebouncedValue(query).trim();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [category, setCategory] = useState<QuestionCategory>('tech');

  const keyword = searchQuery.toLowerCase();
  const visibleQuestions = questions.filter(
    (question) =>
      (categoryId === undefined || question.categoryId === categoryId) &&
      question.question.toLowerCase().includes(keyword),
  );

  const updateSelected = (id: number, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));

  const handleImport = () =>
    importQuestions.mutate(
      { jobId, bankQuestionIds: selectedIds, category },
      {
        onSuccess: ({ data }) => {
          createToast({ type: 'Success', message: `질문 ${data.length}개를 가져왔어요` });
          onClose();
        },
      },
    );

  return (
    <>
      <div className='flex h-89.75 pt-3 max-lg:h-125.5 max-lg:min-h-0 max-lg:flex-col max-lg:gap-3'>
        <CategoryTabs
          categories={categories}
          questions={questions}
          activeId={categoryId}
          onSelect={setCategoryId}
          className='shrink-0 px-4 lg:hidden'
        />
        <ul className='flex w-62 max-lg:hidden shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-subtle pt-3 pr-3 pb-4 pl-4'>
          <li>
            <CategoryItem
              label='전체'
              count={questions.length}
              isActive={categoryId === undefined}
              onClick={() => setCategoryId(undefined)}
            />
          </li>
          {categories.map((item) => (
            <li key={item.id}>
              <CategoryItem
                label={item.name}
                count={questions.filter((question) => question.categoryId === item.id).length}
                isActive={categoryId === item.id}
                onClick={() => setCategoryId(item.id)}
              />
            </li>
          ))}
        </ul>
        <div className='flex min-w-0 flex-1 flex-col gap-2 pt-3 pr-6 pb-4 pl-4 max-lg:min-h-0 max-lg:px-4 max-lg:pt-0'>
          <Input
            aria-label='질문 검색'
            placeholder='질문 검색'
            icon={<Search />}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <SelectAllCheckbox
            ids={visibleQuestions.map(({ id }) => id)}
            selectedIds={selectedIds}
            onSelectedIdsChange={setSelectedIds}
          />
          <ul className='flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto'>
            {visibleQuestions.map((question) => (
              <BankQuestionItem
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
          <div className='flex items-center gap-3'>
            <span className='typo-caption-medium text-neutral-default'>공고 카테고리</span>
            <Select
              aria-label='공고 카테고리'
              options={QUESTION_CATEGORIES}
              value={category}
              onValueChange={setCategory}
              className='w-32'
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
