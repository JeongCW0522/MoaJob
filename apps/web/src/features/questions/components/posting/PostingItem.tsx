import type { Posting } from '@/features/questions/types/questions';
import { cn } from '@/shared/lib';

interface PostingItemProps {
  posting: Posting;
  isActive: boolean;
  onClick: () => void;
}

// Figma 면접 질문 > 공고에서 가져오기 > Posting
export const PostingItem = ({ posting, isActive, onClick }: PostingItemProps) => {
  return (
    <button
      type='button'
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-3 py-2.5 max-lg:border text-left outline-none transition-colors focus-visible:shadow-focus-ring',
        isActive
          ? 'border-primary-300 bg-action-ghost-selected'
          : 'border-subtle hover:bg-action-ghost-hover',
      )}
    >
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='typo-small-regular text-neutral-subtle'>{posting.company}</span>
        <span
          className={cn(
            'truncate typo-caption-medium',
            isActive ? 'text-primary-default' : 'text-neutral-default',
          )}
        >
          {posting.position}
        </span>
      </span>
      <span className='typo-small-regular text-neutral-disabled'>{posting.questions.length}</span>
    </button>
  );
};
