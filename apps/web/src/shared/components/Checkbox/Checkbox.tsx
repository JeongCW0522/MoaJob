import type { ComponentProps, ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/shared/lib';

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  children?: ReactNode;
}

// Figma Components > Checkbox. 실제 input 은 숨기고 peer 상태로 상자를 그린다.
// sr-only 는 absolute 라, relative 가 없으면 스크롤 목록 밖으로 나가 포커스될 때 모달 전체가 밀린다.
export const Checkbox = ({ children, className, ...props }: CheckboxProps) => {
  return (
    <label
      className={cn(
        'relative inline-flex cursor-pointer items-center gap-2 has-disabled:cursor-default',
        className,
      )}
    >
      <input type='checkbox' className='peer sr-only' {...props} />
      <span className='flex size-5 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-input-hover bg-surface-card text-on-primary-default peer-checked:border-0 peer-checked:bg-action-primary-default peer-focus-visible:shadow-focus-ring peer-disabled:border-input-disabled peer-disabled:bg-neutral-100 peer-checked:peer-disabled:bg-action-primary-disabled peer-checked:[&>svg]:visible'>
        <Check aria-hidden='true' className='invisible size-3.5' strokeWidth={3} />
      </span>
      {children && (
        <span className='typo-caption-regular text-neutral-default peer-disabled:text-neutral-disabled'>
          {children}
        </span>
      )}
    </label>
  );
};
