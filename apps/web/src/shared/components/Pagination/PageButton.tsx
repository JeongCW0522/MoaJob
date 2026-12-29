import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib';

// Figma Components > PageButton (State=Disabled 는 disabled 속성으로 처리)
const pageButtonVariants = cva(
  'flex size-9 shrink-0 items-center justify-center rounded-lg text-caption leading-[1.5] [&_svg]:size-[18px]',
  {
    variants: {
      active: {
        true: 'bg-action-primary-default font-medium text-on-primary-default',
        false: 'font-normal text-neutral-subtle disabled:text-neutral-disabled',
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

interface PageButtonProps
  extends ComponentProps<'button'>, VariantProps<typeof pageButtonVariants> {}

export const PageButton = ({ active, className, type = 'button', ...props }: PageButtonProps) => {
  const pageButtonClassName = cn(pageButtonVariants({ active }), className);

  return (
    <button
      type={type}
      aria-current={active ? 'page' : undefined}
      className={pageButtonClassName}
      {...props}
    />
  );
};
