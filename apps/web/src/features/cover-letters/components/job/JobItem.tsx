import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { Badge } from '@/shared/components/Badge/Badge';
import { cn } from '@/shared/lib';

interface JobItemProps {
  job: CoverLetterJob;
  isActive: boolean;
  onClick: () => void;
}

// Figma Components > CoverLetterJobItem
export const JobItem = ({ job, isActive, onClick }: JobItemProps) => {
  return (
    <button
      type='button'
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        'flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-left outline-none transition-colors focus-visible:shadow-focus-ring',
        isActive ? 'bg-action-ghost-selected' : 'hover:bg-action-ghost-hover',
      )}
    >
      <span className='flex w-full items-center gap-2'>
        <span className='min-w-0 flex-1 truncate typo-small-regular text-neutral-subtle'>
          {job.company}
        </span>
        {job.isDocumentPassed && (
          <Badge size='s' color='Success'>
            서류 합격
          </Badge>
        )}
      </span>
      <span className='flex w-full items-center gap-2'>
        <span
          className={cn(
            'min-w-0 flex-1 truncate typo-caption-medium',
            isActive ? 'text-primary-default' : 'text-neutral-default',
          )}
        >
          {job.position}
        </span>
        <span className='typo-small-regular text-neutral-disabled'>
          {job.questionCount}
          <span className='sr-only'>문항</span>
        </span>
      </span>
    </button>
  );
};
