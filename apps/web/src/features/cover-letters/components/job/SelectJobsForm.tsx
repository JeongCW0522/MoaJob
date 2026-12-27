'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { JobOption } from '@/features/cover-letters/components/job/JobOption';
import { useCreateCoverLetterJobs } from '@/features/cover-letters/hooks/useCreateCoverLetterJobs';
import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { Button } from '@/shared/components/Button/Button';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import { createToast } from '@/shared/components/Toast/toastStore';

interface SelectJobsFormProps {
  jobs: CoverLetterJob[];
  onClose: () => void;
}

// 모달이 닫히면 함께 사라져 선택한 공고가 처음 상태로 돌아간다.
export const SelectJobsForm = ({ jobs, onClose }: SelectJobsFormProps) => {
  const createJobs = useCreateCoverLetterJobs();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const updateSelected = (id: number, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));

  const handleAdd = () =>
    createJobs.mutate(selectedIds, {
      onSuccess: () => {
        createToast({ type: 'Success', message: `공고 ${selectedIds.length}개를 추가했어요` });
        onClose();
      },
    });

  return (
    <>
      <ul className='thin-scrollbar flex max-h-[407px] min-h-0 flex-col gap-2 overflow-y-auto px-6 pt-6 pb-4 max-lg:px-4 max-lg:pt-3'>
        {jobs.map((job) => (
          <JobOption
            key={job.jobId}
            job={job}
            checked={selectedIds.includes(job.jobId)}
            onCheckedChange={(checked) => updateSelected(job.jobId, checked)}
          />
        ))}
      </ul>
      <ModalFooter
        left={
          <span className='typo-caption-medium text-primary-default'>
            {selectedIds.length}개 선택됨
          </span>
        }
      >
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button disabled={selectedIds.length === 0 || createJobs.isPending} onClick={handleAdd}>
          {selectedIds.length}개 추가하기
        </Button>
      </ModalFooter>
    </>
  );
};
