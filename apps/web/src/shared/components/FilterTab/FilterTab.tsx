import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib';

// Figma Components > FilterTab
const filterTabVariants = cva(
  'inline-flex h-[38px] shrink-0 items-center gap-2 rounded-xl border pl-[14px] pr-2 text-caption leading-[1.5]',
  {
    variants: {
      selected: {
        true: 'border-primary-500 bg-primary-500 font-bold text-on-primary-default shadow-sm',
        false:
          'border-default bg-surface-card font-medium text-neutral-default transition hover:brightness-95',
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
  children: string;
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
      {/* 선택하면 글자가 굵어져도 너비가 그대로이게, 굵은 글자 너비를 보이지 않게 미리 차지한다. */}
      <span
        data-label={children}
        className='flex flex-col items-center after:invisible after:h-0 after:overflow-hidden after:font-bold after:content-[attr(data-label)]'
      >
        {children}
      </span>
      <span className={countVariants({ selected })}>{count}</span>
    </button>
  );
};
