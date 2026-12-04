'use client';

import { SaveToBankForm } from '@/features/job-detail/components/bank/SaveToBankForm';
import type { JobQuestion } from '@/features/job-detail/types/jobDetail';
import { Modal } from '@/shared/components/Modal/Modal';

interface SaveToBankModalProps {
  question?: JobQuestion;
  onClose: () => void;
}

// Figma 공고 상세 > 질문 은행에 저장 모달
export const SaveToBankModal = ({ question, onClose }: SaveToBankModalProps) => {
  return (
    <Modal
      open={!!question}
      onOpenChange={(open) => !open && onClose()}
      title='질문 은행에 저장'
      description='다른 공고에서도 이 질문을 다시 쓸 수 있어요.'
      className='w-120'
    >
      {question && <SaveToBankForm question={question} onClose={onClose} />}
    </Modal>
  );
};
