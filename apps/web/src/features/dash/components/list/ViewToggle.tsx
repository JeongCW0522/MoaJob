import { LayoutGrid, List } from 'lucide-react';
import type { ViewMode } from '@/features/dash/types/viewMode';
import { cn } from '@/shared/lib';

const VIEW_OPTIONS = [
  { label: '리스트로 보기', value: 'list', icon: List },
  { label: '카드로 보기', value: 'card', icon: LayoutGrid },
] as const;

interface ViewToggleProps {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
}

// Figma Components > ViewToggle. SortToggle 처럼 선택 배경이 옆으로 미끄러져 간다.
export const ViewToggle = ({ value, onChange }: ViewToggleProps) => {
  return (
    <div className='relative flex w-fit shrink-0 gap-1 rounded-xl border border-default bg-surface-card p-1'>
      <span
        aria-hidden='true'
        className={cn(
          'absolute top-1 left-1 size-8 rounded-lg bg-primary-100 transition-transform duration-200 motion-reduce:transition-none',
          value === 'card' && 'translate-x-9',
        )}
      />
      {VIEW_OPTIONS.map(({ label, value: option, icon: Icon }) => (
        <button
          key={option}
          type='button'
          aria-label={label}
          aria-pressed={option === value}
          className={cn(
            'relative flex size-8 items-center justify-center rounded-lg transition',
            option === value
              ? 'text-primary-default'
              : 'text-neutral-subtle hover:bg-action-ghost-hover',
          )}
          onClick={() => onChange(option)}
        >
          <Icon aria-hidden='true' className='size-4.5' />
        </button>
      ))}
    </div>
  );
};
