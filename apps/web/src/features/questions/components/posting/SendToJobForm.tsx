'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { MOCK_POSTINGS } from '@/features/questions/mocks/mockPostings';
import { Button } from '@/shared/components/Button/Button';
import { Select } from '@/shared/components/Select/Select';
import { createToast } from '@/shared/components/Toast/toastStore';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import type { QuestionCategory } from '@/shared/types/question';
import type { BankQuestion } from '@/shared/types/questionBank';

const POSTING_OPTIONS = MOCK_POSTINGS.map((posting) => ({
  value: String(posting.id),
  label: `${posting.company} · ${posting.position}`,
}));

interface SendToJobFormProps {
  question: BankQuestion;
  onClose: () => void;
}

// 모달이 닫히면 함께 사라져 입력값이 처음 상태로 돌아간다.
export const SendToJobForm = ({ question, onClose }: SendToJobFormProps) => {
  const [postingId, setPostingId] = useState('');
  const [category, setCategory] = useState<QuestionCategory>('tech');
  const posting = MOCK_POSTINGS.find((item) => String(item.id) === postingId);

  const handleSend = () => {
    if (!posting) return;
    // TODO(mock): 공고 질문 API 가 생기면 이 질문을 공고에 추가한다.
    createToast({ type: 'Success', message: `‘${posting.company}’ 공고로 보냈어요` });
    onClose();
  };

  return (
    <>
      <div className='flex flex-col gap-4 px-6 pt-5 pb-6'>
        <p className='rounded-lg bg-neutral-100 px-4 py-3.5 typo-caption-medium text-neutral-default'>
          Q. {question.question}
        </p>
        <Select
          label='보낼 공고'
          options={POSTING_OPTIONS}
          value={postingId || undefined}
          onValueChange={setPostingId}
        />
        <Select
          label='공고 카테고리'
          options={QUESTION_CATEGORIES}
          value={category}
          onValueChange={setCategory}
        />
      </div>
      <div className='flex justify-end gap-2 border-t border-subtle px-6 py-4'>
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button disabled={!posting} onClick={handleSend}>
          보내기
        </Button>
      </div>
    </>
  );
};
