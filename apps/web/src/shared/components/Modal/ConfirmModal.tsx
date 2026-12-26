'use client';

import { useRef, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { cva } from 'class-variance-authority';
import { Info, Trash2 } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';

const iconWrapVariants = cva(
  'flex size-11 items-center justify-center rounded-full [&_svg]:size-[22px]',
  {
    variants: {
      type: {
        Default: 'bg-status-info-bg text-status-info-text',
        Danger: 'bg-status-danger-bg text-status-danger-text',
      },
    },
  },
);

interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type?: 'Default' | 'Danger';
  icon?: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  isPending?: boolean;
  onConfirm: () => void;
}

// Figma Components > ConfirmModal. ESC·바깥 클릭 닫기와 포커스 가두기는 Radix Dialog 가 맡는다.
export const ConfirmModal = ({
  open,
  onOpenChange,
  type = 'Default',
  icon,
  title,
  description,
  confirmLabel,
  cancelLabel = '취소',
  isPending,
  onConfirm,
}: ConfirmModalProps) => {
  const contentRef = useRef<HTMLDivElement>(null);

  // 첫 버튼(취소)에 포커스가 가지 않게 하고, 스크린 리더가 모달을 읽도록 모달 자체에 포커스를 둔다.
  const handleOpenAutoFocus = (event: Event) => {
    event.preventDefault();
    contentRef.current?.focus();
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/50' />
        <Dialog.Content
          ref={contentRef}
          onOpenAutoFocus={handleOpenAutoFocus}
          className='fixed top-1/2 left-1/2 z-50 flex w-100 max-w-[calc(100vw-32px)] -translate-1/2 flex-col gap-6 rounded-2xl bg-surface-card p-6 shadow-lg outline-none'
        >
          <div className='flex flex-col gap-3'>
            <span className={iconWrapVariants({ type })}>
              {icon ??
                (type === 'Danger' ? <Trash2 aria-hidden='true' /> : <Info aria-hidden='true' />)}
            </span>
            <Dialog.Title className='typo-subtitle-medium text-neutral-default'>
              {title}
            </Dialog.Title>
            <Dialog.Description className='typo-caption-regular text-neutral-subtle'>
              {description}
            </Dialog.Description>
          </div>
          <div className='flex gap-2'>
            <Dialog.Close asChild>
              <Button variant='Outline' className='flex-1 h-10'>
                {cancelLabel}
              </Button>
            </Dialog.Close>
            <Button
              variant={type === 'Danger' ? 'Danger' : 'Primary'}
              className='flex-1 h-10'
              disabled={isPending}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
