'use client';

import { CategoryForm } from '@/features/questions/components/category/CategoryForm';
import type { CategoryFormMode } from '@/features/questions/types/questions';
import { Modal } from '@/shared/components/Modal/Modal';

const TITLES: Record<CategoryFormMode, string> = {
  create: '카테고리 추가',
  rename: '카테고리 이름 변경',
};

interface CategoryFormModalProps {
  mode?: CategoryFormMode;
  initialName?: string;
  existingNames: string[];
  isPending: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

// Figma 면접 질문 > 카테고리 추가 모달. 이름 변경도 같은 모양으로 쓴다.
export const CategoryFormModal = ({
  mode,
  initialName,
  existingNames,
  isPending,
  onClose,
  onSubmit,
}: CategoryFormModalProps) => {
  return (
    <Modal
      open={!!mode}
      onOpenChange={(open) => !open && onClose()}
      title={mode ? TITLES[mode] : ''}
      className='w-110'
    >
      {mode && (
        <CategoryForm
          mode={mode}
          initialName={initialName}
          existingNames={existingNames}
          isPending={isPending}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  );
};
