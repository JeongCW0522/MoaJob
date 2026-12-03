import type { ComponentProps, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib';

// Figma Components > Button(텍스트, 아이콘+텍스트), IconButton(아이콘만)
const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl outline-none transition-colors focus-visible:shadow-focus-ring',
  {
    variants: {
      variant: {
        Primary:
          'bg-action-primary-default text-on-primary-default enabled:hover:bg-action-primary-hover enabled:active:bg-action-primary-pressed disabled:bg-action-primary-disabled disabled:text-on-primary-disabled',
        Secondary:
          'bg-action-secondary-default text-primary-default enabled:hover:bg-action-secondary-hover enabled:active:bg-action-secondary-pressed disabled:bg-action-secondary-disabled disabled:text-neutral-disabled',
        Outline:
          'border border-default bg-action-ghost-default text-neutral-default enabled:hover:bg-action-ghost-hover enabled:active:bg-action-ghost-pressed disabled:border-input-disabled disabled:text-neutral-disabled',
        Ghost:
          'text-neutral-subtle enabled:hover:bg-action-ghost-hover enabled:active:bg-action-ghost-pressed disabled:text-neutral-disabled',
        Danger:
          'bg-action-danger-default text-on-primary-default enabled:hover:bg-action-danger-hover enabled:active:bg-action-danger-pressed disabled:bg-action-danger-disabled',
      },
      size: {
        l: 'h-12 gap-2 px-5 typo-body-medium [&_svg]:size-5',
        m: 'h-10 gap-2 px-4 typo-caption-medium [&_svg]:size-[18px]',
        s: 'h-8 gap-1 px-3 typo-caption-medium [&_svg]:size-4',
      },
      iconOnly: {
        true: 'rounded-lg px-0',
      },
    },
    compoundVariants: [
      { iconOnly: true, size: 'm', className: 'size-9 [&_svg]:size-5' },
      { iconOnly: true, size: 's', className: 'size-7 [&_svg]:size-4' },
      { iconOnly: true, variant: 'Outline', className: 'bg-transparent text-neutral-subtle' },
      {
        iconOnly: true,
        variant: 'Danger',
        className:
          'bg-transparent text-neutral-subtle enabled:hover:bg-status-danger-bg enabled:hover:text-danger-default enabled:active:bg-semantic-200 enabled:active:text-danger-default',
      },
    ],
    defaultVariants: {
      variant: 'Primary',
      size: 'l',
      iconOnly: false,
    },
  },
);

interface ButtonProps
  extends ComponentProps<'button'>, Omit<VariantProps<typeof buttonVariants>, 'iconOnly'> {
  icon?: ReactNode;
}

export const Button = ({
  variant,
  size,
  icon,
  children,
  className,
  type = 'button',
  ...props
}: ButtonProps) => {
  const iconOnly = !children;
  const buttonClassName = cn(buttonVariants({ variant, size, iconOnly }), className);

  return (
    <button type={type} className={buttonClassName} {...props}>
      {icon}
      {children}
    </button>
  );
};
