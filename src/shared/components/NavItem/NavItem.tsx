import type { ComponentProps, ReactNode } from 'react';
import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib';

// Figma Components > NavItem
const navItemVariants = cva(
  'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-caption leading-[1.5] [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      active: {
        true: 'bg-primary-500 font-bold text-on-primary-default shadow-sm',
        false: 'font-normal text-neutral-subtle hover:bg-action-ghost-hover hover:text-neutral-hover [&_svg]:text-neutral-subtle',
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

interface NavItemProps extends ComponentProps<typeof Link>, VariantProps<typeof navItemVariants> {
  icon: ReactNode;
}

export const NavItem = ({ active, icon, children, className, ...props }: NavItemProps) => {
  const navItemClassName = cn(navItemVariants({ active }), className);

  return (
    <Link aria-current={active ? 'page' : undefined} className={navItemClassName} {...props}>
      {icon}
      <span className='min-w-0 flex-1'>{children}</span>
    </Link>
  );
};
