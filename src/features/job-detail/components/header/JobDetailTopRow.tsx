import type { MouseEvent } from 'react';
import Link from 'next/link';
import { Check, ChevronLeft } from 'lucide-react';

interface JobDetailTopRowProps {
  onBack: (event: MouseEvent<HTMLAnchorElement>) => void;
}

// Figma 공고 상세 > TopRow
export const JobDetailTopRow = ({ onBack }: JobDetailTopRowProps) => {
  return (
    <div className='flex items-center gap-1'>
      <Link
        href='/'
        onClick={onBack}
        className='flex items-center gap-1 typo-caption-medium text-neutral-subtle transition-colors hover:text-neutral-default'
      >
        <ChevronLeft aria-hidden='true' className='size-4.5' />
        대시보드
      </Link>
      {/* TODO(mock): 저장 API 가 생기면 마지막 저장 시각을 보여 준다. */}
      <p className='ml-auto flex items-center gap-1 typo-small-regular text-neutral-subtle'>
        <Check aria-hidden='true' className='size-3.5 text-status-success-text' />
        자동 저장됨 · 방금 전
      </p>
    </div>
  );
};
