'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useDeleteAccount } from '@/features/mypage/hooks/useDeleteAccount';
import type { MyProfile } from '@/shared/types/myProfile';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { Modal } from '@/shared/components/Modal/Modal';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';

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

  const handleWithdraw = () =>
    deleteAccount(undefined, { onSuccess: () => handleOpenChange(false) });

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title='정말 탈퇴하시겠어요?'
      className='w-110'
    >
      <div className='flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pt-4 pb-6 max-lg:px-4'>
        <div className='flex flex-col gap-2 rounded-lg bg-status-danger-bg-subtle px-4 py-3.5 typo-caption-regular text-neutral-700'>
          <p className='typo-caption-medium text-status-danger-text'>
            탈퇴 시 아래 데이터가 즉시 삭제되며 복구할 수 없어요.
          </p>
          <p>· 등록한 공고 {profile.jobCount}개와 전형 결과·회고</p>
          <p>· 공고별 자기소개서, 면접 질문과 답변</p>
          <p>· 질문 은행의 카테고리와 질문 {profile.questionCount}개</p>
          <p>· 알림 내역</p>
        </div>
        <Checkbox checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)}>
          위 내용을 확인했으며 탈퇴에 동의합니다
        </Checkbox>
      </div>
      <ModalFooter>
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button variant='Danger' disabled={!isAgreed || isPending} onClick={handleWithdraw}>
          탈퇴하기
        </Button>
      </ModalFooter>
    </Modal>
  );
};
