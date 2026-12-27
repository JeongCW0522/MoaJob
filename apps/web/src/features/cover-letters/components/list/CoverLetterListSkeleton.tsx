import { cn } from '@/shared/lib';

// 시안의 막대 너비(PC, 모바일)
const QUESTION_WIDTHS = [
  'lg:w-105 w-65',
  'lg:w-85 w-55',
  'lg:w-115 w-65',
  'lg:w-95 w-55',
];

// Figma 자기소개서 > 로딩의 CardSkeleton
export const CoverLetterListSkeleton = () => {
  return (
    <div role='status' aria-label='자기소개서를 불러오는 중' className='flex flex-col gap-3'>
      {QUESTION_WIDTHS.map((width, index) => (
        <div
          key={index}
          className='flex gap-3 rounded-xl border border-subtle px-3 py-4 max-lg:flex-col lg:px-4 lg:py-6'
        >
          <div className='h-5 w-6 shrink-0 rounded-sm bg-neutral-200' />
          <div className={cn('h-5 max-w-full rounded-sm bg-neutral-200', width)} />
        </div>
      ))}
    </div>
  );
};
