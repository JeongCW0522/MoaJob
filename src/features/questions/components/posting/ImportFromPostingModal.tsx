'use client';

import { ImportFromPostingForm } from '@/features/questions/components/posting/ImportFromPostingForm';
import { Modal } from '@/shared/components/Modal/Modal';
import type { BankCategory, BankQuestion } from '@/shared/types/questionBank';

interface ImportFromPostingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: BankCategory[];
  defaultCategoryId: number;
  onImport: (categoryId: number, questions: Omit<BankQuestion, 'id' | 'categoryId'>[]) => void;
}

// Figma 면접 질문 > 공고에서 가져오기 모달
export const ImportFromPostingModal = ({
  open,
  onOpenChange,
  categories,
  defaultCategoryId,
  onImport,
}: ImportFromPostingModalProps) => {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title='공고에서 가져오기'
      description='공고 상세에서 작성한 질문을 질문 은행으로 복사해요.'
      className='w-190'
    >
      <ImportFromPostingForm
        categories={categories}
        defaultCategoryId={defaultCategoryId}
        onImport={onImport}
      />
    </Modal>
  );
};
