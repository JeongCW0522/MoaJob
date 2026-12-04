'use client';

import { SendToJobForm } from '@/features/questions/components/posting/SendToJobForm';
import { Modal } from '@/shared/components/Modal/Modal';
import type { BankQuestion } from '@/shared/types/questionBank';

interface SendToJobModalProps {
  question?: BankQuestion;
  onClose: () => void;
}

// 시안에 없는 화면이라 공고 상세의 '질문 은행에 저장' 모달과 같은 모양으로 만들었다.
export const SendToJobModal = ({ question, onClose }: SendToJobModalProps) => {
  return (
    <Modal
      open={!!question}
      onOpenChange={(open) => !open && onClose()}
      title='공고로 보내기'
      description='이 질문을 공고의 면접 예상 질문으로 복사해요.'
      className='w-120'
    >
      {question && <SendToJobForm question={question} onClose={onClose} />}
    </Modal>
  );
};
