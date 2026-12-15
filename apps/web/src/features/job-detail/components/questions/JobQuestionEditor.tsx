'use client';

import { useState } from 'react';
import { BadgeSelect } from '@/shared/components/BadgeSelect/BadgeSelect';
import { QuestionEditor } from '@/shared/components/QuestionItem/QuestionEditor';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import type { JobQuestion } from '@/shared/types/question';

interface JobQuestionEditorProps {
  initialQuestion: Omit<JobQuestion, 'id'>;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (question: Omit<JobQuestion, 'id'>) => void;
}

// 공고 질문은 작성 중에 카테고리 배지를 눌러 회사 정보·인성·기술 중에서 고른다.
export const JobQuestionEditor = ({
  initialQuestion,
  isSaving,
  onCancel,
  onSave,
}: JobQuestionEditorProps) => {
  const [category, setCategory] = useState(initialQuestion.category);

  return (
    <QuestionEditor
      initialQuestion={initialQuestion}
      category={
        <BadgeSelect
          aria-label='질문 카테고리'
          options={QUESTION_CATEGORIES}
          value={category}
          onChange={setCategory}
        />
      }
      isSaving={isSaving}
      onCancel={onCancel}
      onSave={(draft) => onSave({ ...draft, category })}
    />
  );
};
