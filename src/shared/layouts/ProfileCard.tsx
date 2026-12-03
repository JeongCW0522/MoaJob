import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/shared/lib';

interface ProfileCardProps {
  name: string;
  email: string;
  className?: string;
}

// Figma Components > ProfileCard. 클릭하면 마이페이지로 이동한다.
export const ProfileCard = ({ name, email, className }: ProfileCardProps) => {
  return (
    <Link
      href='/mypage'
      className={cn('flex items-center gap-3 rounded-xl bg-surface-page p-3', className)}
    >
      <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-200 text-caption leading-normal font-bold text-primary-700'>
        {name.charAt(0)}
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-caption leading-normal font-bold text-neutral-default'>
          {name}
        </span>
        <span className='truncate typo-small-regular text-neutral-subtle'>{email}</span>
      </span>
      <ChevronRight aria-hidden='true' className='size-4 shrink-0 text-neutral-disabled' />
    </Link>
  );
};
