'use client';

import { useId } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogoFullIcon } from '@/assets';
import { NotificationPanel } from '@/shared/components/Notification/NotificationPanel';
import { NotificationBell } from '@/shared/components/NotificationBell/NotificationBell';
import { NAVIGATION, getIsActivePath } from '@/shared/constants/navigation';
import { useMyProfile } from '@/shared/hooks/useMyProfile';
import { useNotifications, useReadNotification } from '@/shared/hooks/useNotifications';
import { ProfileButton } from '@/shared/layouts/ProfileButton';
import { cn } from '@/shared/lib';
import type { Notification } from '@/shared/types/notification';

// Figma Composite > Header. 탭은 양옆 열의 폭을 같게 두어 가운데에 놓고, 모바일에서는 TabBar 가 대신한다.
const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const notificationPanelId = useId();
  const { data: profile } = useMyProfile();
  const { data: notifications = [] } = useNotifications();
  const readNotification = useReadNotification();
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const handleNotificationClick = ({ id, jobId, read }: Notification) => {
    if (!read) readNotification.mutate(id);
    document.getElementById(notificationPanelId)?.hidePopover();
    router.push(`/jobs/${jobId}`);
  };

  return (
    <header className='sticky top-0 z-10 grid h-14 grid-cols-[1fr_auto] items-center gap-x-3 border-b border-default bg-surface-card pr-2 pl-4 lg:h-16 lg:grid-cols-[1fr_auto_1fr] lg:px-10'>
      <Link
        href='/jobs'
        aria-label='모아잡 홈'
        className='flex h-full items-center justify-self-start'
      >
        <LogoFullIcon aria-hidden='true' className='max-lg:h-auto max-lg:w-24.5' />
      </Link>

      <nav aria-label='주 메뉴' className='max-lg:hidden'>
        <ul className='flex gap-1'>
          {NAVIGATION.map(({ label, href, icon: Icon }) => {
            const isActive = getIsActivePath(pathname, href);

            return (
              <li key={href} className='shrink-0'>
                <Link
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex h-10 items-center gap-2 rounded-xl pr-4 pl-3.5 text-caption transition leading-normal [&_svg]:size-5',
                    isActive && 'bg-primary-500 font-bold text-on-primary-default shadow-sm',
                    !isActive &&
                      'text-neutral-subtle hover:bg-action-ghost-hover hover:text-neutral-hover',
                  )}
                >
                  <Icon aria-hidden='true' />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className='flex items-center justify-end gap-1 lg:gap-3'>
        <NotificationBell
          count={unreadCount}
          popoverTarget={notificationPanelId}
          className='[anchor-name:--notification-bell]'
        />
        <NotificationPanel
          id={notificationPanelId}
          notifications={notifications}
          isPending={readNotification.isPending}
          onSelect={handleNotificationClick}
          onReadAll={() => readNotification.mutate(undefined)}
        />
        <div className='h-5 border-l border-default max-lg:hidden' />
        <ProfileButton name={profile?.name} email={profile?.email} />
      </div>
    </header>
  );
};

export default Header;
