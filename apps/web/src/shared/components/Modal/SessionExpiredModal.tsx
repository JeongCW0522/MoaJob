'use client';

import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { MascotSleepyIcon } from '@/assets';
import { Button } from '@/shared/components/Button/Button';
import { useSessionExpiredStore } from '@/shared/components/Modal/sessionExpiredStore';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

// Figma 예외 > 세션 만료 모달. 다시 로그인하는 것 말고는 할 수 있는 일이 없어 ESC·바깥 클릭으로 닫히지 않는다.
export const SessionExpiredModal = () => {
  const isExpired = useSessionExpiredStore((state) => state.isExpired);
  const { deleteAccessToken } = useLocalStorage();
  const contentRef = useRef<HTMLDivElement>(null);

  // 입력 중에 모달이 떠도 Enter 로 버튼이 눌리지 않게 모달 자체에 포커스를 둔다.
  const handleOpenAutoFocus = (event: Event) => {
    event.preventDefault();
    contentRef.current?.focus();
  };

  const handleLogin = () => {
    deleteAccessToken();
    // 다음 사용자에게 이전 정보가 보이지 않게 쿼리 캐시까지 비우도록 새로 불러온다.
    window.location.replace('/login');
  };

  return (
    <Dialog.Root open={isExpired}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/50' />
        <Dialog.Content
          ref={contentRef}
          role='alertdialog'
          onOpenAutoFocus={handleOpenAutoFocus}
          className='fixed top-1/2 left-1/2 z-50 flex w-100 max-w-[calc(100vw-32px)] -translate-1/2 flex-col gap-6 rounded-2xl bg-surface-card p-6 shadow-lg outline-none'
        >
          <div className='flex flex-col gap-3'>
            <MascotSleepyIcon aria-hidden='true' className='h-22.5 w-27' />
            <Dialog.Title className='typo-subtitle-medium text-neutral-default'>
              로그인이 만료되었어요
            </Dialog.Title>
            <Dialog.Description className='typo-caption-regular text-neutral-subtle'>
              안전한 이용을 위해 다시 로그인해주세요. 작성 중이던 내용은 저장되지 않을 수 있어요.
            </Dialog.Description>
          </div>
          <Button size='l' onClick={handleLogin}>
            다시 로그인
          </Button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
