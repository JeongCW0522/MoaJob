'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Drawer } from 'vaul';
import { Button } from '@/shared/components/Button/Button';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { useKeyboardHeight } from '@/shared/hooks/useKeyboardHeight';
import { cn } from '@/shared/lib';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  // 데스크톱 모달의 너비. 모바일 시트는 항상 화면 너비를 채운다.
  className?: string;
  children: ReactNode;
}

// 제목·닫기 버튼이 있는 Figma 모달 틀. 본문과 푸터는 children 으로 받는다.
// 모바일에서는 하단 시트(vaul)로 바뀐다. vaul 도 Radix Dialog 위에 만들어져 Dialog.Title·Close 를 같이 쓴다.
export const Modal = ({
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
}: ModalProps) => {
  const isMobile = useIsMobile();
  const keyboardHeight = useKeyboardHeight();
  const { Root, Portal, Overlay, Content } = isMobile ? Drawer : Dialog;

  // 닫는 순간 부모가 내용을 비워도 시트가 내려가는 동안에는 마지막 내용을 보여 준다.
  const [lastView, setLastView] = useState({ title, description, children });
  if (
    open &&
    (lastView.title !== title ||
      lastView.description !== description ||
      lastView.children !== children)
  ) {
    setLastView({ title, description, children });
  }
  const view = open ? { title, description, children } : lastView;

  // 시트가 열리자마자 키보드가 올라오지 않게 첫 입력칸 대신 시트 자체에 포커스를 둔다.
  const handleOpenAutoFocus = (event: Event) => {
    if (!isMobile) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).focus();
  };

  return (
    <Root open={open} onOpenChange={onOpenChange}>
      <Portal>
        <Overlay className='fixed inset-0 z-50 bg-neutral-900/48' />
        <Content
          // 설명이 없을 때만 Radix 의 Description 누락 경고를 끈다.
          {...(!view.description && { 'aria-describedby': undefined })}
          onOpenAutoFocus={handleOpenAutoFocus}
          style={{ '--keyboard-height': `${keyboardHeight}px` } as CSSProperties}
          className={cn(
            'fixed z-50 flex flex-col bg-surface-card shadow-lg outline-none',
            isMobile
              ? // vaul 은 키보드가 닫힌 뒤에도 시트 높이를 px 로 묶어 둬서 내용이 늘어도 커지지 않는다. 높이와 위치는 여기서 정한다.
                'inset-x-0 bottom-(--keyboard-height)! h-auto! max-h-[calc(100dvh-56px-var(--keyboard-height))] rounded-t-2xl'
              : [
                  'top-1/2 left-1/2 max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] -translate-1/2 overflow-hidden rounded-2xl',
                  className,
                ],
          )}
        >
          <div className='flex items-start pt-5 pr-4 pb-1 pl-6 max-lg:pr-3 max-lg:pl-4'>
            <div className='flex flex-1 flex-col gap-1'>
              <Dialog.Title className='typo-title-bold text-neutral-default'>
                {view.title}
              </Dialog.Title>
              {view.description && (
                <Dialog.Description className='typo-caption-regular text-neutral-subtle'>
                  {view.description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <Button variant='Ghost' size='m' icon={<X />} aria-label='닫기' />
            </Dialog.Close>
          </div>
          {view.children}
        </Content>
      </Portal>
    </Root>
  );
};
