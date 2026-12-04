'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search } from 'lucide-react';
import { BankCategoryItem } from '@/features/job-detail/components/bank/BankCategoryItem';
import { BankQuestionItem } from '@/features/job-detail/components/bank/BankQuestionItem';
import {
  MOCK_BANK_CATEGORIES,
  MOCK_BANK_QUESTIONS,
} from '@/features/job-detail/mocks/mockQuestionBank';
import type { JobQuestion } from '@/features/job-detail/types/jobDetail';
import { Button } from '@/shared/components/Button/Button';
import { Input } from '@/shared/components/Input/Input';
import { Select } from '@/shared/components/Select/Select';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import type { QuestionCategory } from '@/shared/types/question';

interface ImportFromBankFormProps {
  onImport: (questions: Omit<JobQuestion, 'id'>[]) => void;
}

// 모달이 닫히면 함께 사라져 선택한 질문이 처음 상태로 돌아간다.
export const ImportFromBankForm = ({ onImport }: ImportFromBankFormProps) => {
  // TODO(mock): 질문 은행 API 가 생기면 서버의 카테고리와 질문을 쓴다.
  const [categoryId, setCategoryId] = useState<number>();
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [category, setCategory] = useState<QuestionCategory>('tech');

  const keyword = query.trim().toLowerCase();
  const visibleQuestions = MOCK_BANK_QUESTIONS.filter(
    (question) =>
      (categoryId === undefined || question.categoryId === categoryId) &&
      question.question.toLowerCase().includes(keyword),
  );

  const updateSelected = (id: number, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));

  const handleImport = () =>
    onImport(
      MOCK_BANK_QUESTIONS.filter((question) => selectedIds.includes(question.id)).map(
        (question) => ({ category, question: question.question, answer: question.answer }),
      ),
    );

  return (
    <>
      <div className='flex h-[359px] pt-3'>
        <ul className='flex shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-subtle pt-3 pr-3 pb-4 pl-4'>
          <li>
            <BankCategoryItem
              label='전체'
              count={MOCK_BANK_QUESTIONS.length}
              isActive={categoryId === undefined}
              onClick={() => setCategoryId(undefined)}
            />
          </li>
          {MOCK_BANK_CATEGORIES.map((item) => (
            <li key={item.id}>
              <BankCategoryItem
                label={item.name}
                count={
                  MOCK_BANK_QUESTIONS.filter((question) => question.categoryId === item.id).length
                }
                isActive={categoryId === item.id}
                onClick={() => setCategoryId(item.id)}
              />
            </li>
          ))}
        </ul>
        <div className='flex min-w-0 flex-1 flex-col gap-2 pt-3 pr-6 pb-4 pl-4'>
          <Input
            aria-label='질문 검색'
            placeholder='질문 검색'
            icon={<Search />}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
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
      <div className='flex items-center gap-3 border-t border-subtle px-6 py-4'>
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
        <div className='ml-auto flex gap-2'>
          <Dialog.Close asChild>
            <Button variant='Outline'>취소</Button>
          </Dialog.Close>
          <Button disabled={selectedIds.length === 0} onClick={handleImport}>
            {selectedIds.length}개 가져오기
          </Button>
        </div>
      </div>
    </>
  );
};
