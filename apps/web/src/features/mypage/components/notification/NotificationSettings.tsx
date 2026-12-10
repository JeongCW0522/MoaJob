'use client';

import { useState } from 'react';
import { Bell, Calendar, Clock, Info } from 'lucide-react';
import { SettingRow } from '@/features/mypage/components/notification/SettingRow';

// Figma Components > NotificationSettings (마이페이지 알림 설정 카드)
export const NotificationSettings = () => {
  // TODO(mock): 알림 설정 API가 생기면 서버 값과 useMutation 으로 바꾼다.
  const [dayBefore, setDayBefore] = useState(true);
  const [closed, setClosed] = useState(true);

  return (
    <section className='flex w-90 flex-col gap-5 rounded-[16px] bg-surface-card px-6 py-7 shadow-sm'>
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
          checked={dayBefore}
          onCheckedChange={setDayBefore}
        />
        <SettingRow
          icon={<Clock aria-hidden='true' />}
          title='마감 처리 알림'
          description='마감일이 지나 공고가 자동으로 마감되면 알려드려요.'
          checked={closed}
          onCheckedChange={setClosed}
        />
      </div>
      <div className='flex gap-2.5 rounded-xl bg-status-info-bg p-4'>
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
