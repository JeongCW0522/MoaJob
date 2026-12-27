'use client';

import { SelectJobsForm } from '@/features/cover-letters/components/job/SelectJobsForm';
import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { Modal } from '@/shared/components/Modal/Modal';

interface SelectJobsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobs: CoverLetterJob[];
  writingJobId?: number;
}

// Figma 자기소개서 > 공고 선택 모달
export const SelectJobsModal = ({
  open,
  onOpenChange,
  jobs,
  writingJobId,
}: SelectJobsModalProps) => {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title='공고 선택'
      description='지원한 공고는 자동으로 추가돼요. 빼도 문항은 남아요.'
      className='w-120'
    >
      {jobs.length > 0 ? (
        <SelectJobsForm
          jobs={jobs}
          writingJobId={writingJobId}
          onClose={() => onOpenChange(false)}
        />
      ) : (
        <EmptyState
          title='추가할 수 있는 공고가 없어요'
          description='등록한 공고에 모두 지원했어요'
          className='pt-19 pb-20 max-lg:pt-16'
        />
      )}
    </Modal>
  );
};
