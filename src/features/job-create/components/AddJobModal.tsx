'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { AddJobForm } from '@/features/job-create/components/AddJobForm';
import { Button } from '@/shared/components/Button/Button';

interface AddJobModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Figma Screens > 03 공고 추가. ESC·바깥 클릭 닫기와 포커스 가두기는 Radix Dialog 가 맡는다.
export const AddJobModal = ({ open, onOpenChange }: AddJobModalProps) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/48' />
        <Dialog.Content
          aria-describedby={undefined}
          className='fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-140 max-w-[calc(100vw-32px)] -translate-1/2 flex-col overflow-hidden rounded-2xl bg-surface-card shadow-lg outline-none'
        >
          <div className='flex items-center pt-5 pr-4 pb-1 pl-6'>
            <Dialog.Title className='flex-1 typo-title-bold text-neutral-default'>공고 추가</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant='Ghost' size='m' icon={<X />} aria-label='닫기' />
            </Dialog.Close>
          </div>
          <AddJobForm onClose={() => onOpenChange(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
