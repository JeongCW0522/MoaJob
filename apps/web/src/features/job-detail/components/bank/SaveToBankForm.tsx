'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useRouter } from 'next/navigation';
import { Folder } from 'lucide-react';
import type { JobQuestion } from '@/shared/types/question';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { Input } from '@/shared/components/Input/Input';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import { Select } from '@/shared/components/Select/Select';
import { createToast } from '@/shared/components/Toast/toastStore';
import { useBankCategories } from '@/shared/hooks/useBankCategories';
import { useImportJobQuestions } from '@/shared/hooks/useImportJobQuestions';

interface SaveToBankFormProps {
  question: JobQuestion;
  onClose: () => void;
}

// 모달이 닫히면 함께 사라져 입력값이 처음 상태로 돌아간다.
export const SaveToBankForm = ({ question, onClose }: SaveToBankFormProps) => {
  const router = useRouter();
  const { data: categories = [] } = useBankCategories();
  const importQuestions = useImportJobQuestions();
  const hasAnswer = !!question.answer.trim();
  const [category, setCategory] = useState('');
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [withAnswer, setWithAnswer] = useState(hasAnswer);
  const categoryName = category.trim();

  const handleSave = () => {
    // 새 이름으로 이미 있는 카테고리를 적었으면 그 카테고리에 저장한다.
    const existing = categories.find((item) => item.name === categoryName);
    importQuestions.mutate(
      {
        jobQuestionIds: [question.id],
        withAnswer,
        ...(existing ? { categoryId: existing.id } : { categoryName }),
      },
      {
        onSuccess: () => {
          createToast({
            type: 'Success',
            message: `질문 은행의 ‘${categoryName}’에 저장했어요`,
            action: { label: '보러 가기', onClick: () => router.push('/questions') },
          });
          onClose();
        },
      },
    );
  };

  return (
    <>
      <div className='flex min-h-0 flex-col items-start gap-4 overflow-y-auto px-6 pt-5 pb-6 max-lg:px-4'>
        <div className='flex w-full flex-col gap-1.5 rounded-lg bg-neutral-100 px-4 py-3.5'>
          <p className='typo-caption-medium text-neutral-default'>Q. {question.question}</p>
          {hasAnswer && (
            <p className='line-clamp-2 typo-caption-regular text-neutral-subtle'>
              A. {question.answer}
            </p>
          )}
        </div>
        {isNewCategory ? (
          <Input
            label='저장할 카테고리'
            icon={<Folder />}
            autoFocus
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder='새 카테고리 이름'
            className='w-full'
          />
        ) : (
          <>
            <Select
              label='저장할 카테고리'
              icon={<Folder />}
              options={categories.map(({ name }) => ({ value: name, label: name }))}
              value={category || undefined}
              onValueChange={setCategory}
              className='w-full'
            />
            <button
              type='button'
              onClick={() => {
                setCategory('');
                setIsNewCategory(true);
              }}
              className='typo-caption-medium text-primary-default transition-colors hover:text-primary-hover'
            >
              + 새 카테고리 만들기
            </button>
          </>
        )}
        <Checkbox
          checked={withAnswer}
          disabled={!hasAnswer}
          onChange={(event) => setWithAnswer(event.target.checked)}
        >
          답변도 함께 저장
        </Checkbox>
      </div>
      <ModalFooter>
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button disabled={!categoryName || importQuestions.isPending} onClick={handleSave}>
          저장
        </Button>
      </ModalFooter>
    </>
  );
};
