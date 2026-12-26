import type { ReactNode } from 'react';
import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib';

// 로그인으로 가는 링크라 button 인 공통 Button 대신 같은 모양의 a 로 만든다.
const startLinkVariants = cva(
  'inline-flex shrink-0 items-center justify-center rounded-xl whitespace-nowrap outline-none transition focus-visible:shadow-focus-ring',
  {
    variants: {
      variant: {
        Primary:
          'bg-action-primary-default text-on-primary-default hover:bg-action-primary-hover active:bg-action-primary-pressed',
        Ghost:
          'text-neutral-subtle hover:bg-action-ghost-hover active:bg-action-ghost-pressed',
      },
      size: {
        l: 'h-11 px-5 typo-body-medium',
        m: 'h-9 px-4 typo-caption-medium',
      },
    },
    defaultVariants: { variant: 'Primary', size: 'l' },
  },
);

interface StartLinkProps extends VariantProps<typeof startLinkVariants> {
  className?: string;
  children: ReactNode;
}

export const StartLink = ({ variant, size, className, children }: StartLinkProps) => {
  return (
    <Link href='/login' className={cn(startLinkVariants({ variant, size }), className)}>
      {children}
    </Link>
  );
};
