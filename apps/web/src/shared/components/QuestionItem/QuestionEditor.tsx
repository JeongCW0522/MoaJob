'use client';

import { useState, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';
import { Textarea } from '@/shared/components/Textarea/Textarea';

type QuestionDraft = {
  question: string;
  answer: string;
};

interface QuestionEditorProps {
  initialQuestion?: QuestionDraft;
  // 카테고리 배지 자리. 화면마다 고정 배지나 카테고리 선택을 넣는다.
  category: ReactNode;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (draft: QuestionDraft) => void;
}

// Figma Components > QuestionItem 의 작성 상태. 질문을 먼저 입력하고 답변을 입력한다.
export const QuestionEditor = ({
  initialQuestion = { question: '', answer: '' },
  category,
  isSaving,
  onCancel,
  onSave,
}: QuestionEditorProps) => {
  const [draft, setDraft] = useState(initialQuestion);

  const handleSave = () => onSave({ question: draft.question.trim(), answer: draft.answer.trim() });

  return (
    <li className='flex flex-col gap-3 rounded-xl border-[1.5px] border-input-focus bg-surface-card p-4 max-lg:gap-2 max-lg:p-3'>
      <div className='flex items-center gap-3 max-lg:flex-wrap max-lg:gap-2'>
        <GripVertical aria-hidden='true' className='size-5 shrink-0 text-neutral-disabled' />
        {category}
        <input
          aria-label='질문'
          autoFocus
          value={draft.question}
          onChange={(event) => setDraft((prev) => ({ ...prev, question: event.target.value }))}
          placeholder='질문을 입력해주세요'
          className='min-w-0 flex-1 max-lg:basis-full rounded-lg border border-input-default bg-surface-card px-3 py-2.5 typo-body-medium text-neutral-default outline-none transition-colors placeholder:text-neutral-disabled focus:border-input-focus'
        />
      </div>
      <Textarea
        aria-label='답변'
        value={draft.answer}
        onChange={(event) => setDraft((prev) => ({ ...prev, answer: event.target.value }))}
        maxLength={1000}
        placeholder='답변을 입력해주세요'
      />
      <div className='flex justify-end gap-2'>
        <Button variant='Outline' size='s' onClick={onCancel}>
          취소
        </Button>
        <Button size='s' disabled={!draft.question.trim() || isSaving} onClick={handleSave}>
          저장
        </Button>
      </div>
    </li>
  );
};
