'use client';

import { useState } from 'react';
import {
  CircleX,
  FileCheck,
  FileText,
  Info,
  LogOut,
  Mail,
  MessageCircleQuestion,
} from 'lucide-react';
import { AccountCard } from '@/features/mypage/components/account/AccountCard';
import { AccountCardSkeleton } from '@/features/mypage/components/account/AccountCardSkeleton';
import { MenuCard } from '@/features/mypage/components/menu/MenuCard';
import { MenuRow } from '@/features/mypage/components/menu/MenuRow';
import { NotificationSettings } from '@/features/mypage/components/notification/NotificationSettings';
import { PolicyModal } from '@/shared/components/Modal/PolicyModal';
import { WithdrawModal } from '@/features/mypage/components/account/WithdrawModal';
import { LogoutModal } from '@/shared/components/Modal/LogoutModal';
import { createToast } from '@/shared/components/Toast/toastStore';
import { useMyProfile } from '@/shared/hooks/useMyProfile';
import { PRIVACY_POLICY, SERVICE_TERMS } from '@/shared/constants/policies';
import { CONTACT_EMAIL } from '@/shared/constants/site';
import type { Policy } from '@/shared/types/policy';

const APP_VERSION = 'v1.0.0';

// Figma Screens > 06 마이페이지
export const MypageContainer = () => {
  const [policy, setPolicy] = useState<Policy>();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const { data: profile, isError, error } = useMyProfile();

  // 실패하면 app/error.tsx 의 500 화면을 보여 준다. 보던 정보가 있으면 그대로 둔다.
  if (isError && !profile) throw error;

  const handleContactClick = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      createToast({ type: 'Success', message: '이메일 주소를 복사했어요' });
    } catch {
      createToast({ type: 'Error', message: '이메일 주소를 복사하지 못했어요' });
    }
  };

  return (
    <div className='flex items-start gap-6 pb-6 max-lg:flex-col max-lg:items-stretch max-lg:gap-4'>
      {/* 모바일에서는 알림 설정이 계정 카드와 메뉴 사이로 들어온다. */}
      <div className='flex min-w-0 flex-1 flex-col gap-5 max-lg:contents'>
        {profile ? <AccountCard profile={profile} /> : <AccountCardSkeleton />}
        <div className='flex flex-col gap-5 max-lg:order-1 max-lg:gap-4'>
          <MenuCard title='고객 지원'>
            <MenuRow
              icon={<MessageCircleQuestion aria-hidden='true' />}
              label='자주 묻는 질문'
              hasChevron
              href='/mypage/support'
            />
            <MenuRow
              icon={<Mail aria-hidden='true' />}
              label='문의하기'
              value={CONTACT_EMAIL}
              onClick={handleContactClick}
            />
          </MenuCard>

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
      </div>
      <NotificationSettings />

      <PolicyModal policy={policy} onClose={() => setPolicy(undefined)} />

      <LogoutModal open={isLogoutOpen} onOpenChange={setIsLogoutOpen} />
      {profile && (
        <WithdrawModal open={isWithdrawOpen} onOpenChange={setIsWithdrawOpen} profile={profile} />
      )}
    </div>
  );
};
