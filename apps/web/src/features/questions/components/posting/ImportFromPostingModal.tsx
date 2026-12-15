'use client';

import { ImportFromPostingForm } from '@/features/questions/components/posting/ImportFromPostingForm';
import { Modal } from '@/shared/components/Modal/Modal';
import type { BankCategory } from '@/shared/types/questionBank';

interface ImportFromPostingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: BankCategory[];
  defaultCategoryId: number;
  onImported: (categoryId: number) => void;
}

// Figma 면접 질문 > 공고에서 가져오기 모달
export const ImportFromPostingModal = ({
  open,
  onOpenChange,
  categories,
  defaultCategoryId,
  onImported,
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
        onImported={(categoryId) => {
          onOpenChange(false);
          onImported(categoryId);
        }}
      />
    </Modal>
  );
};
