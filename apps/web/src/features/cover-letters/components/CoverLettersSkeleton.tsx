import { Search } from 'lucide-react';
import { CoverLetterListSkeleton } from '@/features/cover-letters/components/list/CoverLetterListSkeleton';
import { Input } from '@/shared/components/Input/Input';
import { cn } from '@/shared/lib';

// 시안의 포지션 막대 너비
const POSITION_WIDTHS = ['w-35', 'w-40', 'w-37.5', 'w-32.5', 'w-36'];

// Figma 자기소개서 > 로딩 (스켈레톤)
export const CoverLettersSkeleton = () => {
  return (
    <div className='flex items-start gap-5 pb-6 max-lg:flex-col max-lg:items-stretch max-lg:gap-4 lg:pt-15 lg:pb-16'>
      <div className='h-[38px] rounded-xl bg-neutral-200 lg:hidden' />
      <div
        inert
        className='flex w-70 shrink-0 flex-col gap-2 rounded-[16px] bg-surface-card px-3 pt-4 pb-3 shadow-sm max-lg:hidden'
      >
        <p className='pb-2 pl-2 typo-caption-medium text-neutral-subtle'>공고</p>
        <Input aria-label='공고 검색' placeholder='기업, 포지션 검색' icon={<Search />} readOnly />
        {POSITION_WIDTHS.map((width) => (
          <div key={width} className='flex flex-col gap-[7px] p-3'>
            <div className='h-3.5 w-12 rounded-sm bg-neutral-200' />
            <div className={cn('h-4 rounded-sm bg-neutral-200', width)} />
          </div>
        ))}
      </div>
      <div className='flex min-w-0 flex-1 flex-col gap-4 rounded-[16px] bg-surface-card px-7 pt-6 pb-7 shadow-sm max-lg:p-4'>
        <div className='h-6 w-45 rounded-sm bg-neutral-200' />
        <CoverLetterListSkeleton />
      </div>
    </div>
  );
};
