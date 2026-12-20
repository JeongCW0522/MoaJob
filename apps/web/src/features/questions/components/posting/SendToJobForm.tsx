'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@/shared/components/Button/Button';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import { Select } from '@/shared/components/Select/Select';
import { createToast } from '@/shared/components/Toast/toastStore';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import { useImportBankQuestions } from '@/shared/hooks/useImportBankQuestions';
import { useJobs } from '@/shared/hooks/useJobs';
import type { QuestionCategory } from '@/shared/types/question';
import type { BankQuestion } from '@/shared/types/questionBank';

interface SendToJobFormProps {
  question: BankQuestion;
  onClose: () => void;
}

// 모달이 닫히면 함께 사라져 입력값이 처음 상태로 돌아간다.
export const SendToJobForm = ({ question, onClose }: SendToJobFormProps) => {
  const { data: jobs = [] } = useJobs();
  const importQuestions = useImportBankQuestions();
  const [jobId, setJobId] = useState('');
  const [category, setCategory] = useState<QuestionCategory>('tech');
  const job = jobs.find((item) => String(item.id) === jobId);

  const handleSend = () => {
    if (!job) return;
    importQuestions.mutate(
      { jobId: job.id, bankQuestionIds: [question.id], category },
      {
        onSuccess: () => {
          createToast({ type: 'Success', message: `‘${job.company}’ 공고로 보냈어요` });
          onClose();
        },
      },
    );
  };

  return (
    <>
      <div className='flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pt-5 pb-6 max-lg:px-4'>
        <p className='rounded-lg bg-neutral-100 px-4 py-3.5 typo-caption-medium text-neutral-default'>
          Q. {question.question}
        </p>
        <Select
          label='보낼 공고'
          options={jobs.map(({ id, company, position }) => ({
            value: String(id),
            label: `${company} · ${position}`,
          }))}
          value={jobId || undefined}
          onValueChange={setJobId}
        />
        <Select
          label='공고 카테고리'
          options={QUESTION_CATEGORIES}
          value={category}
          onValueChange={setCategory}
        />
      </div>
      <ModalFooter>
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button disabled={!job || importQuestions.isPending} onClick={handleSend}>
          보내기
        </Button>
      </ModalFooter>
    </>
  );
};
