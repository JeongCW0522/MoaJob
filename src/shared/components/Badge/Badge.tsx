import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib';

// Figma Components > Badge
const badgeVariants = cva('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm', {
  variants: {
    color: {
      Neutral: 'bg-status-neutral-bg text-status-neutral-text',
      Primary: 'bg-status-info-bg text-status-info-text',
      Success: 'bg-status-success-bg text-status-success-text',
      Warning: 'bg-status-warning-bg text-status-warning-text',
      Danger: 'bg-status-danger-bg text-status-danger-text',
    },
    size: {
      m: 'h-6 px-2 typo-small-medium',
      s: 'h-5 px-[6px] text-[11px] leading-[1.5] font-medium',
    },
  },
  defaultVariants: {
    color: 'Neutral',
    size: 'm',
  },
});

export type BadgeColor = NonNullable<VariantProps<typeof badgeVariants>['color']>;

interface BadgeProps extends Omit<ComponentProps<'span'>, 'color'>, VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export const Badge = ({ color, size, dot = false, children, className, ...props }: BadgeProps) => {
  const badgeClassName = cn(badgeVariants({ color, size }), className);

  return (
    <span className={badgeClassName} {...props}>
      {dot && <span aria-hidden='true' className='size-1.5 rounded-full bg-current' />}
      {children}
    </span>
  );
};
