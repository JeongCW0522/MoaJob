'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';
import type { Policy } from '@/features/mypage/types/policy';

interface PolicyModalProps {
  policy?: Policy;
  onClose: () => void;
}

// Figma 마이페이지 > 서비스 이용약관. 개인정보 처리방침도 같은 모달로 보여 준다.
export const PolicyModal = ({ policy, onClose }: PolicyModalProps) => {
  return (
    <Dialog.Root open={Boolean(policy)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/48' />
        {policy && (
          <Dialog.Content
            aria-describedby={undefined}
            className='fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-160 max-w-[calc(100vw-32px)] -translate-1/2 flex-col overflow-hidden rounded-2xl bg-surface-card shadow-lg outline-none'
          >
            <div className='flex items-start pt-5 pr-4 pb-1 pl-6'>
              <div className='flex flex-1 flex-col gap-1'>
                <Dialog.Title className='typo-title-bold text-neutral-default'>
                  {policy.title}
                </Dialog.Title>
                <p className='typo-caption-regular text-neutral-subtle'>
                  시행일 {policy.effectiveDate}
                </p>
              </div>
              <Dialog.Close asChild>
                <Button variant='Ghost' size='m' icon={<X />} aria-label='닫기' />
              </Dialog.Close>
            </div>
            <div className='flex min-h-0 flex-col px-6 pt-4 pb-6'>
              <div className='flex h-120 min-h-0 flex-col gap-4 overflow-y-auto pr-2'>
                {policy.clauses.map((clause) => (
                  <section key={clause.title} className='flex flex-col gap-1.5'>
                    <h3 className='typo-body-medium text-neutral-default'>{clause.title}</h3>
                    <p className='typo-caption-regular text-neutral-700'>{clause.content}</p>
                  </section>
                ))}
              </div>
            </div>
            <div className='flex justify-end border-t border-subtle px-6 py-4'>
              <Dialog.Close asChild>
                <Button>확인</Button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
};
