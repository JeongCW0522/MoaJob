import Link from 'next/link';
import { Building2, BriefcaseBusiness, LayoutDashboard } from 'lucide-react';
import { LogoIcon } from '@/assets';

const navigation = [
  { label: '대시보드', href: '#overview', icon: LayoutDashboard },
  { label: '채용 공고', href: '#jobs', icon: BriefcaseBusiness },
  { label: '기업 관리', href: '#companies', icon: Building2 },
];

export default function Sidebar() {
  return (
    <aside className='w-full shrink-0 border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-dvh lg:w-65 lg:border-b-0 lg:border-r'>
      <div className='flex items-center justify-between gap-6 px-5 py-4 lg:h-full lg:flex-col lg:items-stretch lg:justify-start lg:px-4 lg:py-6'>
        <Link href='/'>
          <LogoIcon width='140' height='100%' />
        </Link>

        <nav aria-label='주 메뉴' className='min-w-0 flex-1 lg:mt-10 lg:flex-none'>
          <ul className='flex gap-1 overflow-x-auto lg:flex-col'>
            {navigation.map(({ label, href, icon: Icon }, index) => (
              <li key={label} className='shrink-0'>
                <Link
                  href={href}
                  aria-current={index === 0 ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    index === 0
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon aria-hidden='true' size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
