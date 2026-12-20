'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAVIGATION, getIsActivePath } from '@/shared/constants/navigation';
import { cn } from '@/shared/lib';

// Figma Components > MobileTabBar. 모바일에서 헤더 메뉴 대신 화면 아래에 고정한다.
export const TabBar = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label='주 메뉴'
      // Toaster 가 이 표시를 보고 탭 바 위로 올라온다.
      data-tab-bar
      className='fixed inset-x-0 bottom-0 z-10 h-16 border-t border-default bg-surface-card px-4 lg:hidden'
    >
      <ul className='flex h-full'>
        {NAVIGATION.map(({ label, href, icon: Icon }) => {
          const isActive = getIsActivePath(pathname, href);

          return (
            <li key={href} className='flex-1'>
              <Link
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-1 rounded-lg outline-none transition-colors focus-visible:shadow-focus-ring [&_svg]:size-5',
                  isActive
                    ? 'typo-small-medium text-primary-default'
                    : 'typo-small-regular text-neutral-subtle',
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
  );
};
