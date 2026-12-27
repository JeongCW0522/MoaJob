import { cn } from '@/shared/lib';

// 시안의 SkeletonRow 막대 크기(가로 x 세로)
const BARS = ['w-65 h-4', 'w-20 h-5', 'w-18 h-5', 'w-27.5 h-4', 'w-20 h-5', 'w-37.5 h-3.5'];

// Figma Screens > 대시보드 > 로딩 (스켈레톤)
export const JobListSkeleton = () => {
  return (
    <section
      aria-label='공고 목록'
      aria-busy='true'
      className='overflow-hidden rounded-[16px] border border-default bg-surface-card shadow-sm'
    >
      <div
        aria-hidden='true'
        className='flex h-10 items-center gap-3 max-lg:hidden bg-primary-100 px-4 typo-small-medium text-neutral-subtle'
      >
        <span className='w-5' />
        <span className='flex-1'>회사 / 포지션</span>
        <span className='w-24'>출처</span>
        <span className='w-20'>고용 형태</span>
        <span className='w-30'>마감일</span>
        <span className='w-24'>상태</span>
        <span className='w-8 text-center'>링크</span>
        <span className='w-9' />
      </div>
      <ul>
        {Array.from({ length: 6 }, (_, row) => (
          <li
            key={row}
            className='flex h-18 items-center gap-4 border-b border-subtle px-4 max-lg:h-auto max-lg:flex-col max-lg:items-start max-lg:gap-2.5 max-lg:py-4 max-lg:*:nth-[n+4]:hidden'
          >
            {BARS.map((size, index) => (
              <span key={index} className={cn('shrink-0 rounded-sm bg-neutral-200', size)} />
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
};
