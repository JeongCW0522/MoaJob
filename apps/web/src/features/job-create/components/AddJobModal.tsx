'use client';

import { AddJobForm } from '@/features/job-create/components/AddJobForm';
import { Modal } from '@/shared/components/Modal/Modal';

interface AddJobModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Figma Screens > 03 공고 추가
export const AddJobModal = ({ open, onOpenChange }: AddJobModalProps) => {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title='공고 추가' className='w-140'>
      <AddJobForm onClose={() => onOpenChange(false)} />
    </Modal>
  );
};
