import type { MouseEvent } from 'react';
import Link from 'next/link';
import { Check, ChevronLeft } from 'lucide-react';
import { getTimeAgo } from '@/shared/utils/date';

interface JobDetailTopRowProps {
  // 마지막 저장 시각(ISO 8601)
  updatedAt: string;
  onBack: (event: MouseEvent<HTMLAnchorElement>) => void;
}

// Figma 공고 상세 > TopRow
export const JobDetailTopRow = ({ updatedAt, onBack }: JobDetailTopRowProps) => {
  return (
    <div className='flex items-center gap-1'>
      <Link
        href='/jobs'
        onClick={onBack}
        className='flex items-center gap-1 typo-caption-medium text-neutral-subtle transition-colors hover:text-neutral-default'
      >
        <ChevronLeft aria-hidden='true' className='size-4.5' />
        대시보드
      </Link>
      <p className='ml-auto flex items-center gap-1 typo-small-regular text-neutral-subtle'>
        <Check aria-hidden='true' className='size-3.5 text-status-success-text' />
        자동 저장됨 · {getTimeAgo(updatedAt)}
      </p>
    </div>
  );
};
