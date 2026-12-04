import { Folder } from 'lucide-react';
import { cn } from '@/shared/lib';

interface BankCategoryItemProps {
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}

// Figma Components > CategoryItem (질문 은행 카테고리 목록 항목)
export const BankCategoryItem = ({ label, count, isActive, onClick }: BankCategoryItemProps) => {
  return (
    <button
      type='button'
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        'flex h-10 w-55 shrink-0 items-center gap-2 rounded-lg px-3 text-left outline-none transition-colors focus-visible:shadow-focus-ring',
        isActive ? 'bg-action-ghost-selected' : 'hover:bg-action-ghost-hover',
      )}
    >
      <Folder
        aria-hidden='true'
        className={cn(
          'size-4.5 shrink-0',
          isActive ? 'text-primary-default' : 'text-neutral-subtle',
        )}
      />
      <span
        className={cn(
          'min-w-0 flex-1 truncate',
          isActive
            ? 'typo-caption-medium text-primary-default'
            : 'typo-caption-regular text-neutral-default',
        )}
      >
        {label}
      </span>
      <span className='typo-small-regular text-neutral-disabled'>{count}</span>
    </button>
  );
};
