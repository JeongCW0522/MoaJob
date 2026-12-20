'use client';

import { useState, type SubmitEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { CategoryFormMode } from '@/features/questions/types/questions';
import { Button } from '@/shared/components/Button/Button';
import { Input } from '@/shared/components/Input/Input';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';

const MAX_LENGTH = 20;

interface CategoryFormProps {
  mode: CategoryFormMode;
  initialName?: string;
  existingNames: string[];
  isPending: boolean;
  onSubmit: (name: string) => void;
}

// 모달이 닫히면 함께 사라져 입력값이 처음 상태로 돌아간다.
export const CategoryForm = ({
  mode,
  initialName = '',
  existingNames,
  isPending,
  onSubmit,
}: CategoryFormProps) => {
  const [name, setName] = useState(initialName);
  const trimmed = name.trim();
  const isDuplicate =
    trimmed.toLowerCase() !== initialName.toLowerCase() &&
    existingNames.some((existing) => existing.toLowerCase() === trimmed.toLowerCase());
  const canSubmit = !isPending && !!trimmed && !isDuplicate && trimmed !== initialName;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSubmit) onSubmit(trimmed);
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className='px-6 pt-5 pb-6 max-lg:px-4'>
        <Input
          label='카테고리 이름'
          autoFocus
          maxLength={MAX_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
          helper={`최대 ${MAX_LENGTH}자까지 입력할 수 있어요 (${name.length}/${MAX_LENGTH})`}
          error={isDuplicate ? '이미 같은 이름의 카테고리가 있어요' : undefined}
        />
      </div>
      <ModalFooter>
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button type='submit' disabled={!canSubmit}>
          {mode === 'create' ? '추가' : '변경'}
        </Button>
      </ModalFooter>
    </form>
  );
};
