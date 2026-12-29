import type { ComponentProps } from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { cn } from '@/shared/lib';

// Figma Components > DropdownMenu. 최대 높이 280px 를 넘으면 스크롤한다.
export const DropdownMenu = ({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) => {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position='popper'
        sideOffset={4}
        className={cn(
          'z-50 max-h-[min(280px,var(--radix-select-content-available-height))] w-(--radix-select-trigger-width) overflow-hidden rounded-xl border border-subtle bg-surface-card shadow-lg',
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className='thin-scrollbar flex flex-col gap-1 p-2'>
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
};
