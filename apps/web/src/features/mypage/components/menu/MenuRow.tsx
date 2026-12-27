import type { ReactNode } from 'react';
import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/shared/lib';

const menuRowVariants = cva(
  'flex h-14 w-full items-center gap-3 px-4 text-left lg:pr-6 lg:pl-7 typo-body-regular [&>svg]:size-5 [&>svg]:shrink-0',
  {
    variants: {
      type: {
        Default: 'text-neutral-default [&>svg]:text-neutral-subtle',
        Danger: 'text-danger-default',
      },
    },
    defaultVariants: { type: 'Default' },
  },
);

interface MenuRowProps extends VariantProps<typeof menuRowVariants> {
  icon: ReactNode;
  label: string;
  value?: string;
  hasChevron?: boolean;
  href?: string;
  onClick?: () => void;
}

// Figma 마이페이지 > Row
export const MenuRow = ({ type, icon, label, value, hasChevron, href, onClick }: MenuRowProps) => {
  const content = (
    <>
      {icon}
      <span className='flex-1'>{label}</span>
      {value && (
        <span
          className={cn(
            'typo-caption-regular text-neutral-disabled',
            onClick && 'text-neutral-subtle',
          )}
        >
          {value}
        </span>
      )}
      {hasChevron && (
        <ChevronRight aria-hidden='true' className='size-4.5! text-neutral-disabled!' />
      )}
    </>
  );

  const interactiveClassName = cn(
    menuRowVariants({ type }),
    'cursor-pointer outline-none transition-colors hover:bg-action-ghost-hover focus-visible:bg-action-ghost-hover',
  );

  if (href) {
    return (
      <Link href={href} className={interactiveClassName}>
        {content}
      </Link>
    );
  }

  if (!onClick) return <div className={menuRowVariants({ type })}>{content}</div>;

  return (
    <button type='button' onClick={onClick} className={interactiveClassName}>
      {content}
    </button>
  );
};
