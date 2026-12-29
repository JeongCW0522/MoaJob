import type { ReactNode } from 'react';
import { MascotHappyIcon } from '@/assets';
import { cn } from '@/shared/lib';

interface EmptyStateProps {
  title: string;
  description?: string;
  mascot?: ReactNode;
  action?: ReactNode;
  className?: string;
}

// Figma Components > EmptyState. 공고·필터 결과·질문·알림이 없을 때 쓴다.
export const EmptyState = ({
  title,
  description,
  mascot = <MascotHappyIcon aria-hidden='true' width={144} height={120} />,
  action,
  className,
}: EmptyStateProps) => {
  return (
    <div className={cn('flex flex-col items-center gap-4 px-6 py-10 text-center', className)}>
      {mascot}
      <div className='flex flex-col items-center gap-1'>
        <p className='typo-subtitle-medium text-neutral-default'>{title}</p>
        {description && (
          <p className='typo-caption-regular whitespace-pre-line text-neutral-subtle'>
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
};
