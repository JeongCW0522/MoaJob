import { SpinnerIcon } from '@/assets';
import { cn } from '@/shared/lib';

interface SpinnerProps {
  className?: string;
}

// Figma Components > Spinner. 로딩 중임을 알리려면 돌아야 해서 animate-spin 을 쓴다.
export const Spinner = ({ className }: SpinnerProps) => {
  return (
    <span role='status' aria-label='불러오는 중' className={cn('inline-flex size-6', className)}>
      <SpinnerIcon aria-hidden='true' className='size-full animate-spin' />
    </span>
  );
};
