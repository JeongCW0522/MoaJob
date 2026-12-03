import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib';

interface SwitchProps extends Omit<ComponentProps<'button'>, 'onChange'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

// Figma Components > Switch. Disabled 는 시안처럼 전체 투명도 40% 로 그린다.
export const Switch = ({ checked, onCheckedChange, className, ...props }: SwitchProps) => {
  return (
    <button
      type='button'
      role='switch'
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'flex h-6 w-11 shrink-0 items-center rounded-full bg-neutral-300 p-0.5 outline-none focus-visible:shadow-focus-ring disabled:opacity-40 aria-checked:justify-end aria-checked:bg-primary-500',
        className,
      )}
      {...props}
    >
      <span className='size-5 rounded-full bg-surface-card shadow-sm' />
    </button>
  );
};
