'use client';

import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
}

// 제목·닫기 버튼이 있는 Figma 모달 틀. 본문과 푸터는 children 으로 받는다.
export const Modal = ({
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
}: ModalProps) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/48' />
        <Dialog.Content
          // 설명이 없을 때만 Radix 의 Description 누락 경고를 끈다.
          {...(!description && { 'aria-describedby': undefined })}
          className={cn(
            'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] -translate-1/2 flex-col overflow-hidden rounded-2xl bg-surface-card shadow-lg outline-none',
            className,
          )}
        >
          <div className='flex items-start pt-5 pr-4 pb-1 pl-6'>
            <div className='flex flex-1 flex-col gap-1'>
              <Dialog.Title className='typo-title-bold text-neutral-default'>{title}</Dialog.Title>
              {description && (
                <Dialog.Description className='typo-caption-regular text-neutral-subtle'>
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <Button variant='Ghost' size='m' icon={<X />} aria-label='닫기' />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
