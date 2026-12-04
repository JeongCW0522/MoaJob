'use client';

import { ImportFromBankForm } from '@/features/job-detail/components/bank/ImportFromBankForm';
import type { JobQuestion } from '@/features/job-detail/types/jobDetail';
import { Modal } from '@/shared/components/Modal/Modal';

interface ImportFromBankModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (questions: Omit<JobQuestion, 'id'>[]) => void;
}

// Figma 공고 상세 > 질문 은행에서 가져오기 모달
export const ImportFromBankModal = ({ open, onOpenChange, onImport }: ImportFromBankModalProps) => {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title='질문 은행에서 가져오기'
      description='질문 은행에 정리해둔 질문을 이 공고로 복사해요. 원본은 그대로 유지돼요.'
      className='w-190'
    >
      <ImportFromBankForm onImport={onImport} />
    </Modal>
  );
};
