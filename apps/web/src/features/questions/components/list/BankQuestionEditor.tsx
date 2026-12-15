'use client';

import { useState } from 'react';
import { Badge } from '@/shared/components/Badge/Badge';
import { BadgeSelect } from '@/shared/components/BadgeSelect/BadgeSelect';
import { QuestionEditor } from '@/shared/components/QuestionItem/QuestionEditor';
import type { BankCategory, BankQuestion } from '@/shared/types/questionBank';

interface BankQuestionEditorProps {
  initialQuestion: Omit<BankQuestion, 'id'>;
  categories: BankCategory[];
  // '전체' 에서는 어느 카테고리에 넣을지 배지를 눌러 고른다.
  canChangeCategory: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (question: Omit<BankQuestion, 'id'>) => void;
}

export const BankQuestionEditor = ({
  initialQuestion,
  categories,
  canChangeCategory,
  isSaving,
  onCancel,
  onSave,
}: BankQuestionEditorProps) => {
  const [categoryId, setCategoryId] = useState(initialQuestion.categoryId);
  const category = categories.find((item) => item.id === categoryId);

  return (
    <QuestionEditor
      initialQuestion={initialQuestion}
      category={
        canChangeCategory ? (
          <BadgeSelect
            aria-label='질문 카테고리'
            options={categories.map((item) => ({
              value: String(item.id),
              label: item.name,
              color: 'Primary',
            }))}
            value={String(categoryId)}
            onChange={(value) => setCategoryId(Number(value))}
          />
        ) : (
          <Badge color='Primary'>{category?.name}</Badge>
        )
      }
      isSaving={isSaving}
      onCancel={onCancel}
      onSave={(draft) => onSave({ ...draft, categoryId })}
    />
  );
};
