import type { ComponentProps } from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check } from 'lucide-react';
import { cn } from '@/shared/lib';

// Figma Components > MenuItem. Hover 는 키보드 이동과 같게 data-highlighted 로 그린다.
export const MenuItem = ({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) => {
  return (
    <SelectPrimitive.Item
      className={cn(
        'flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 typo-caption-regular text-neutral-default outline-none data-highlighted:bg-action-ghost-hover data-[state=checked]:bg-action-ghost-selected data-[state=checked]:font-medium data-[state=checked]:text-primary-default',
        className,
      )}
      {...props}
    >
      <span className='min-w-0 flex-1 truncate'>
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      </span>
      <SelectPrimitive.ItemIndicator className='shrink-0'>
        <Check aria-hidden='true' className='size-4' />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
};
