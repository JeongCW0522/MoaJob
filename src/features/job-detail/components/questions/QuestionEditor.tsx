import { useState } from 'react';
import { GripVertical } from 'lucide-react';
import { CategorySelect } from '@/features/job-detail/components/questions/CategorySelect';
import type { JobQuestion } from '@/features/job-detail/types/jobDetail';
import { Button } from '@/shared/components/Button/Button';
import { Textarea } from '@/shared/components/Textarea/Textarea';

interface QuestionEditorProps {
  initialQuestion: Omit<JobQuestion, 'id'>;
  onCancel: () => void;
  onSave: (question: Omit<JobQuestion, 'id'>) => void;
}

// Figma 공고 상세 > 질문 추가·수정. 질문을 먼저 입력하고 답변을 입력한다.
export const QuestionEditor = ({ initialQuestion, onCancel, onSave }: QuestionEditorProps) => {
  const [draft, setDraft] = useState(initialQuestion);

  const handleSave = () =>
    onSave({ ...draft, question: draft.question.trim(), answer: draft.answer.trim() });

  return (
    <li className='flex flex-col gap-3 rounded-xl border-[1.5px] border-input-focus bg-surface-card p-4'>
      <div className='flex items-center gap-3'>
        <GripVertical aria-hidden='true' className='size-5 shrink-0 text-neutral-disabled' />
        <CategorySelect
          value={draft.category}
          onChange={(category) => setDraft((prev) => ({ ...prev, category }))}
        />
        <input
          aria-label='질문'
          autoFocus
          value={draft.question}
          onChange={(event) => setDraft((prev) => ({ ...prev, question: event.target.value }))}
          placeholder='질문을 입력해주세요'
          className='min-w-0 flex-1 rounded-lg border border-input-default bg-surface-card px-3 py-2.5 typo-body-medium text-neutral-default outline-none transition-colors placeholder:text-neutral-disabled focus:border-input-focus'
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
        <Button size='s' disabled={!draft.question.trim()} onClick={handleSave}>
          저장
        </Button>
      </div>
    </li>
  );
};
