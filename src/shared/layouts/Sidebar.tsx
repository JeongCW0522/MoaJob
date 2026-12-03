'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoFullIcon } from '@/assets';
import { NavItem } from '@/shared/components/NavItem/NavItem';
import { MOCK_USER } from '@/shared/constants/mockUser';
import { NAVIGATION, getIsActivePath } from '@/shared/constants/navigation';
import { ProfileCard } from '@/shared/layouts/ProfileCard';

// Figma Composite > Sidebar. 1024px 미만에서는 가로 메뉴 바로 바뀐다.
const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className='w-full shrink-0 border-b border-subtle bg-surface-card lg:sticky lg:top-0 lg:h-dvh lg:w-65 lg:border-b-0 lg:border-r'>
      <div className='flex items-center justify-between gap-6 px-5 py-4 lg:h-full lg:flex-col lg:items-stretch lg:justify-start lg:gap-10 lg:px-4 lg:py-6'>
        <Link href='/' aria-label='모아잡 홈' className='shrink-0 lg:pl-2'>
          <LogoFullIcon aria-hidden='true' />
        </Link>

        <nav aria-label='주 메뉴' className='min-w-0 flex-1 lg:flex-none'>
          <ul className='flex gap-1 overflow-x-auto lg:flex-col'>
            {NAVIGATION.map(({ label, href, icon: Icon }) => (
              <li key={href} className='shrink-0'>
                <NavItem href={href} active={getIsActivePath(pathname, href)} icon={<Icon aria-hidden='true' />}>
                  {label}
                </NavItem>
              </li>
            ))}
          </ul>
        </nav>

        <ProfileCard name={MOCK_USER.name} email={MOCK_USER.email} className='hidden lg:mt-auto lg:flex' />
      </div>
    </aside>
  );
};

export default Sidebar;
