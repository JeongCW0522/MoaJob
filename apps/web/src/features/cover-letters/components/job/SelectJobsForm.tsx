'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { JobOption } from '@/features/cover-letters/components/job/JobOption';
import { useUpdateCoverLetterJobs } from '@/features/cover-letters/hooks/useUpdateCoverLetterJobs';
import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { Button } from '@/shared/components/Button/Button';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import { createToast } from '@/shared/components/Toast/toastStore';

interface SelectJobsFormProps {
  jobs: CoverLetterJob[];
  // 문항을 쓰는 중인 공고. 빼면 쓰던 글이 사라져서 고르지 못하게 한다.
  writingJobId?: number;
  onClose: () => void;
}

// 모달이 닫히면 함께 사라져 선택한 공고가 처음 상태로 돌아간다.
export const SelectJobsForm = ({ jobs, writingJobId, onClose }: SelectJobsFormProps) => {
  const updateJobs = useUpdateCoverLetterJobs();
  const [selectedIds, setSelectedIds] = useState(() =>
    jobs.filter(({ isAdded }) => isAdded).map(({ jobId }) => jobId),
  );
  const changedJobs = jobs.filter(({ jobId, isAdded }) => isAdded !== selectedIds.includes(jobId));

  const updateSelected = (id: number, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));

  const handleSave = () =>
    updateJobs.mutate(
      {
        addedIds: changedJobs.filter(({ isAdded }) => !isAdded).map(({ jobId }) => jobId),
        removedIds: changedJobs.filter(({ isAdded }) => isAdded).map(({ jobId }) => jobId),
      },
      {
        onSuccess: () => {
          createToast({ type: 'Success', message: '공고 목록을 저장했어요' });
          onClose();
        },
      },
    );

  return (
    <>
      <ul className='thin-scrollbar flex max-h-[407px] min-h-0 flex-col gap-2 overflow-y-auto px-6 pt-6 pb-4 max-lg:px-4 max-lg:pt-3'>
        {jobs.map((job) => (
          <JobOption
            key={job.jobId}
            job={job}
            checked={selectedIds.includes(job.jobId)}
            disabled={job.jobId === writingJobId}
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
        <Button disabled={changedJobs.length === 0 || updateJobs.isPending} onClick={handleSave}>
          저장
        </Button>
      </ModalFooter>
    </>
  );
};
