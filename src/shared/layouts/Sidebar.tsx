import Link from 'next/link';
import { Building2, BriefcaseBusiness, LayoutDashboard } from 'lucide-react';
import { LogoIcon } from '@/assets';
import { NavItem } from '@/shared/components/NavItem/NavItem';

const navigation = [
  { label: '대시보드', href: '#overview', icon: LayoutDashboard },
  { label: '채용 공고', href: '#jobs', icon: BriefcaseBusiness },
  { label: '기업 관리', href: '#companies', icon: Building2 },
];

export default function Sidebar() {
  return (
    <aside className='w-full shrink-0 border-b border-default bg-surface-card lg:sticky lg:top-0 lg:h-dvh lg:w-65 lg:border-b-0 lg:border-r'>
      <div className='flex items-center justify-between gap-6 px-5 py-4 lg:h-full lg:flex-col lg:items-stretch lg:justify-start lg:px-4 lg:py-6'>
        <Link href='/'>
          <LogoIcon width='140' height='100%' />
        </Link>

        <nav aria-label='주 메뉴' className='min-w-0 flex-1 lg:mt-10 lg:flex-none'>
          <ul className='flex gap-1 overflow-x-auto lg:flex-col'>
            {navigation.map(({ label, href, icon: Icon }, index) => (
              <li key={label} className='shrink-0'>
                {/* shortcut: 라우팅이 아직 없어 첫 메뉴를 활성으로 고정, 실제 경로가 생기면 usePathname 으로 바꾼다 */}
                <NavItem href={href} active={index === 0} icon={<Icon aria-hidden='true' />}>
                  {label}
                </NavItem>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
