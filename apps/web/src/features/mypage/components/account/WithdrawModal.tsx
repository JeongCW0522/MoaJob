'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useDeleteAccount } from '@/features/mypage/hooks/useDeleteAccount';
import type { MyProfile } from '@/shared/types/myProfile';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';

interface WithdrawModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: MyProfile;
}

// Figma 마이페이지 > 회원 탈퇴 확인. 동의 체크 전에는 탈퇴하기를 누를 수 없다.
export const WithdrawModal = ({ open, onOpenChange, profile }: WithdrawModalProps) => {
  const [isAgreed, setIsAgreed] = useState(false);
  const { mutate: deleteAccount, isPending } = useDeleteAccount();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setIsAgreed(false);
    onOpenChange(nextOpen);
  };

  const handleWithdraw = () => deleteAccount(undefined, { onSuccess: () => handleOpenChange(false) });

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/48' />
        <Dialog.Content
          aria-describedby={undefined}
          className='fixed top-1/2 left-1/2 z-50 flex w-110 max-w-[calc(100vw-32px)] -translate-1/2 flex-col overflow-hidden rounded-2xl bg-surface-card shadow-lg outline-none'
        >
          <div className='flex items-start pt-5 pr-4 pb-1 pl-6'>
            <Dialog.Title className='flex-1 typo-title-bold text-neutral-default'>
              정말 탈퇴하시겠어요?
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant='Ghost' size='m' icon={<X />} aria-label='닫기' />
            </Dialog.Close>
          </div>
          <div className='flex flex-col gap-4 px-6 pt-4 pb-6'>
            <div className='flex flex-col gap-2 rounded-lg bg-status-danger-bg-subtle px-4 py-3.5 typo-caption-regular text-neutral-700'>
              <p className='typo-caption-medium text-status-danger-text'>
                탈퇴 시 아래 데이터가 즉시 삭제되며 복구할 수 없어요.
              </p>
              <p>· 등록한 공고 {profile.jobCount}개와 전형 결과·회고</p>
              <p>· 공고별 면접 질문과 답변</p>
              <p>· 질문 은행의 카테고리와 질문 {profile.questionCount}개</p>
              <p>· 알림 내역</p>
            </div>
            <Checkbox checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)}>
              위 내용을 확인했으며 탈퇴에 동의합니다
            </Checkbox>
          </div>
          <div className='flex justify-end gap-2 border-t border-subtle px-6 py-4'>
            <Dialog.Close asChild>
              <Button variant='Outline'>취소</Button>
            </Dialog.Close>
            <Button variant='Danger' disabled={!isAgreed || isPending} onClick={handleWithdraw}>
              탈퇴하기
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
