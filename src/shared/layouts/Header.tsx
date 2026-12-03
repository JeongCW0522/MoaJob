'use client';

import { usePathname } from 'next/navigation';
import { NotificationBell } from '@/shared/components/NotificationBell/NotificationBell';
import { MOCK_USER } from '@/shared/constants/mockUser';
import { NAVIGATION, getIsActivePath } from '@/shared/constants/navigation';
import { ProfileButton } from '@/shared/layouts/ProfileButton';

// Figma Composite > Header. 제목은 현재 경로의 메뉴 이름을 쓴다.
const Header = () => {
  const pathname = usePathname();
  const title = NAVIGATION.find(({ href }) => getIsActivePath(pathname, href))?.label;

  return (
    <header className='sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-default bg-surface-card px-10'>
      <h1 className='typo-title-bold text-neutral-default'>{title}</h1>
      <div className='flex-1' />
      <NotificationBell count={MOCK_USER.unreadNotificationCount} />
      <div className='h-5 border-l border-default' />
      <ProfileButton name={MOCK_USER.name} />
    </header>
  );
};

export default Header;
