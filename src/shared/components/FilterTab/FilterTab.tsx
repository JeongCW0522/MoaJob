import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib';

// Figma Components > FilterTab
const filterTabVariants = cva(
  'inline-flex h-[38px] shrink-0 items-center gap-2 rounded-xl pl-[14px] pr-2 text-caption leading-[1.5]',
  {
    variants: {
      selected: {
        true: 'bg-primary-500 font-bold text-on-primary-default shadow-sm',
        false:
          'border border-default bg-surface-card font-medium text-neutral-default transition hover:brightness-95',
      },
    },
    defaultVariants: {
      selected: false,
    },
  },
);

const countVariants = cva(
  'flex h-5 items-center rounded-full px-2 text-small leading-[1.5] font-bold',
  {
    variants: {
      selected: {
        true: 'bg-[rgba(255,255,255,0.22)]',
        false: 'bg-status-neutral-bg text-neutral-subtle',
      },
    },
    defaultVariants: {
      selected: false,
    },
  },
);

interface FilterTabProps extends ComponentProps<'button'>, VariantProps<typeof filterTabVariants> {
  // 불러오는 중에는 '–' 를 넣는다.
  count: number | string;
}

export const FilterTab = ({
  selected,
  count,
  children,
  className,
  type = 'button',
  ...props
}: FilterTabProps) => {
  const filterTabClassName = cn(filterTabVariants({ selected }), className);

  return (
    <button type={type} aria-pressed={!!selected} className={filterTabClassName} {...props}>
      {children}
      <span className={countVariants({ selected })}>{count}</span>
    </button>
  );
};
