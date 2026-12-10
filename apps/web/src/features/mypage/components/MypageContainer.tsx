'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CircleX, FileCheck, FileText, Info, LogOut } from 'lucide-react';
import { AccountCard } from '@/features/mypage/components/AccountCard';
import { AccountCardSkeleton } from '@/features/mypage/components/AccountCardSkeleton';
import { MenuCard } from '@/features/mypage/components/MenuCard';
import { MenuRow } from '@/features/mypage/components/MenuRow';
import { NotificationSettings } from '@/features/mypage/components/NotificationSettings';
import { PolicyModal } from '@/features/mypage/components/PolicyModal';
import { WithdrawModal } from '@/features/mypage/components/WithdrawModal';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { useLogout } from '@/shared/hooks/useLogout';
import { useMyProfile } from '@/shared/hooks/useMyProfile';
import { PRIVACY_POLICY, SERVICE_TERMS } from '@/features/mypage/constants/policies';
import type { Policy } from '@/features/mypage/types/policy';

const APP_VERSION = 'v1.0.0';

// Figma Screens > 06 마이페이지
export const MypageContainer = () => {
  const router = useRouter();
  const [policy, setPolicy] = useState<Policy>();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const { data: profile, isError, error } = useMyProfile();
  const { mutate: logout, isPending: isLogoutPending } = useLogout();

  // 실패하면 app/error.tsx 의 500 화면을 보여 준다. 보던 정보가 있으면 그대로 둔다.
  if (isError && !profile) throw error;

  // TODO(mock): 탈퇴 API가 생기면 요청이 성공한 뒤 이동한다.
  const handleWithdraw = () => router.replace('/login');

  return (
    <div className='flex items-start gap-6 pb-6'>
      <div className='flex min-w-0 flex-1 flex-col gap-5'>
        {profile ? <AccountCard profile={profile} /> : <AccountCardSkeleton />}
        <MenuCard title='서비스'>
          <MenuRow
            icon={<FileText aria-hidden='true' />}
            label='서비스 이용약관'
            hasChevron
            onClick={() => setPolicy(SERVICE_TERMS)}
          />
          <MenuRow
            icon={<FileCheck aria-hidden='true' />}
            label='개인정보 처리방침'
            hasChevron
            onClick={() => setPolicy(PRIVACY_POLICY)}
          />
          <MenuRow icon={<Info aria-hidden='true' />} label='버전 정보' value={APP_VERSION} />
        </MenuCard>

        <MenuCard title='계정'>
          <MenuRow
            icon={<LogOut aria-hidden='true' />}
            label='로그아웃'
            onClick={() => setIsLogoutOpen(true)}
          />
          <MenuRow
            type='Danger'
            icon={<CircleX aria-hidden='true' />}
            label='회원 탈퇴'
            onClick={() => setIsWithdrawOpen(true)}
          />
        </MenuCard>
      </div>
      <NotificationSettings />

      <PolicyModal policy={policy} onClose={() => setPolicy(undefined)} />

      <ConfirmModal
        open={isLogoutOpen}
        onOpenChange={setIsLogoutOpen}
        icon={<LogOut aria-hidden='true' />}
        title='로그아웃할까요?'
        description='다시 로그인하면 저장된 공고와 질문을 그대로 볼 수 있어요.'
        confirmLabel='로그아웃'
        isPending={isLogoutPending}
        onConfirm={() => logout()}
      />
      {profile && (
        <WithdrawModal
          open={isWithdrawOpen}
          onOpenChange={setIsWithdrawOpen}
          profile={profile}
          onConfirm={handleWithdraw}
        />
      )}
    </div>
  );
};
