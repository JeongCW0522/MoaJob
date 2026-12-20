'use client';

import { Bell, Calendar, Clock, Info } from 'lucide-react';
import { SettingRow } from '@/features/mypage/components/notification/SettingRow';
import { useNotificationSettings } from '@/features/mypage/hooks/useNotificationSettings';
import { useUpdateNotificationSettings } from '@/features/mypage/hooks/useUpdateNotificationSettings';

// Figma Components > NotificationSettings (마이페이지 알림 설정 카드)
export const NotificationSettings = () => {
  const { data, isError, error } = useNotificationSettings();
  const { mutate, isPending, variables } = useUpdateNotificationSettings();

  // 내 정보와 같이 실패하면 app/error.tsx 의 500 화면을 보여 준다.
  if (isError && !data) throw error;

  // 저장하는 동안에는 방금 누른 값을 먼저 보여 준다. 실패하면 서버 값으로 돌아간다.
  const settings = data && { ...data, ...(isPending && variables) };

  return (
    <section
      aria-busy={!settings}
      className='flex w-full flex-col lg:w-90 gap-5 rounded-[16px] bg-surface-card px-6 py-7 shadow-sm'
    >
      <div className='flex flex-col gap-2'>
        <h2 className='flex items-center gap-2 text-subtitle leading-[1.4] font-bold text-neutral-default'>
          <Bell aria-hidden='true' className='size-5' />
          알림 설정
        </h2>
        <p className='typo-caption-regular text-neutral-subtle'>
          공고 마감이 다가오거나 마감되면 서비스 안에서 알려드려요.
        </p>
      </div>
      <hr className='border-subtle' />
      <div className='flex flex-col gap-5'>
        <SettingRow
          icon={<Calendar aria-hidden='true' />}
          title='마감 하루 전 알림'
          description='마감일 하루 전에 알림을 받아요.'
          checked={settings?.notifyDeadline}
          disabled={isPending}
          onCheckedChange={(notifyDeadline) => mutate({ notifyDeadline })}
        />
        <SettingRow
          icon={<Clock aria-hidden='true' />}
          title='마감 처리 알림'
          description='마감일이 지나 공고가 자동으로 마감되면 알려드려요.'
          checked={settings?.notifyClosed}
          disabled={isPending}
          onCheckedChange={(notifyClosed) => mutate({ notifyClosed })}
        />
      </div>
      <div className='flex gap-2.5 rounded-xl bg-status-info-bg-subtle p-4'>
        <Info aria-hidden='true' className='size-4.5 shrink-0 text-status-info-text' />
        <div className='flex flex-col gap-1'>
          <p className='text-caption leading-normal font-bold text-status-info-text'>
            알림은 이렇게 확인해요
          </p>
          <p className='typo-small-regular text-neutral-subtle'>
            상단의 벨 아이콘에서 지난 알림을 모아볼 수 있어요. 알림은 30일 동안 보관돼요.
          </p>
        </div>
      </div>
    </section>
  );
};
