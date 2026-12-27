'use client';

import { useState } from 'react';
import { GripVertical } from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';
import type { CoverLetterDraft } from '@/features/cover-letters/types/coverLetters';
import { getCharacterCount } from '@/features/cover-letters/utils/text';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { Textarea } from '@/shared/components/Textarea/Textarea';

interface CoverLetterEditorProps {
  number: number;
  initialDraft?: CoverLetterDraft;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (draft: CoverLetterDraft) => void;
}

// Figma Components > CoverLetterItem 의 Editing 상태
export const CoverLetterEditor = ({
  number,
  initialDraft = { question: '', answer: '' },
  isSaving,
  onCancel,
  onSave,
}: CoverLetterEditorProps) => {
  const [draft, setDraft] = useState(initialDraft);
  // 문항이 이미 있으면 바로 답변을 쓰게 한다.
  const isAnswerFirst = !!initialDraft.question;

  const handleSave = () => onSave({ question: draft.question.trim(), answer: draft.answer.trim() });

  return (
    <li className='flex flex-col gap-3 rounded-xl border-[1.5px] border-input-focus bg-surface-card p-4 max-lg:gap-2 max-lg:px-3 max-lg:pt-2 max-lg:pb-3'>
      <div className='flex items-center gap-3 max-lg:flex-wrap max-lg:gap-2'>
        <GripVertical aria-hidden='true' className='size-5 shrink-0 text-neutral-disabled' />
        <Badge color='Primary'>{number}</Badge>
        <TextareaAutosize
          aria-label='문항'
          autoFocus={!isAnswerFirst}
          value={draft.question}
          onChange={(event) => setDraft((prev) => ({ ...prev, question: event.target.value }))}
          placeholder='문항을 입력해주세요'
          className='min-w-0 flex-1 resize-none rounded-lg border border-input-default bg-surface-card px-3 py-2.5 typo-body-medium text-neutral-default outline-none transition-colors placeholder:text-neutral-disabled focus:border-input-focus max-lg:basis-full'
        />
      </div>
      <Textarea
        aria-label='답변'
        autoFocus={isAnswerFirst}
        value={draft.answer}
        onChange={(event) => setDraft((prev) => ({ ...prev, answer: event.target.value }))}
        placeholder='답변을 입력해주세요'
      />
      <div className='flex items-center gap-2 max-lg:flex-col max-lg:items-stretch'>
        <p className='flex-1 typo-small-regular text-neutral-subtle'>
          {getCharacterCount(draft.answer)}
        </p>
        <div className='flex justify-end gap-2'>
          <Button variant='Outline' size='s' disabled={isSaving} onClick={onCancel}>
            취소
          </Button>
          <Button size='s' disabled={!draft.question.trim() || isSaving} onClick={handleSave}>
            저장
          </Button>
        </div>
      </div>
    </li>
  );
};
