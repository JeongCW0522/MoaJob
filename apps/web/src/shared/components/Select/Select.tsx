'use client';

import { useId, useRef, type MouseEvent, type ReactNode } from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib';
import type { Option } from '@/shared/types/option';
import { DropdownMenu } from '@/shared/components/DropdownMenu/DropdownMenu';
import { MenuItem } from '@/shared/components/DropdownMenu/MenuItem';

interface SelectProps<T extends string> {
  options: Option<T>[];
  value?: T;
  onValueChange?: (value: T) => void;
  label?: string;
  // 보이는 label 이 없을 때 트리거의 이름
  'aria-label'?: string;
  placeholder?: string;
  icon?: ReactNode;
  name?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
}

// Figma Components > Select. 메뉴 열기·키보드 이동·바깥 클릭 닫기는 Radix Select 가 맡는다.
export const Select = <T extends string>({
  options,
  value,
  onValueChange,
  label,
  'aria-label': ariaLabel,
  placeholder = '선택해주세요',
  icon,
  name,
  disabled,
  error,
  className,
}: SelectProps<T>) => {
  const triggerId = useId();
  const errorId = `${triggerId}-error`;
  const isClosingTapRef = useRef(false);

  // 터치하면 pointerdown 에 메뉴가 닫히고, 뒤따르는 click 이 트리거에 닿아 다시 열린다. 그 click 만 무시한다.
  const handlePointerDownOutside = () => {
    isClosingTapRef.current = true;
    document.addEventListener(
      'pointerdown',
      () => {
        isClosingTapRef.current = false;
      },
      { capture: true, once: true },
    );
  };

  const handleTriggerClick = (event: MouseEvent) => {
    if (isClosingTapRef.current) event.preventDefault();
  };

  return (
    <div className={className}>
      <SelectPrimitive.Root
        value={value}
        onValueChange={onValueChange}
        name={name}
        disabled={disabled}
      >
        <div className='flex flex-col gap-2'>
          {label && (
            <label htmlFor={triggerId} className='typo-caption-medium text-neutral-default'>
              {label}
            </label>
          )}
          <SelectPrimitive.Trigger
            id={triggerId}
            onClick={handleTriggerClick}
            aria-label={ariaLabel}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'group flex h-11 w-full items-center gap-2 overflow-hidden rounded-lg border bg-surface-card px-3 text-left typo-body-regular text-neutral-default outline-none focus-visible:shadow-focus-ring disabled:border-input-disabled disabled:bg-neutral-100 disabled:text-neutral-disabled data-placeholder:text-neutral-disabled data-[state=open]:border-[1.5px] data-[state=open]:border-input-focus [&_svg]:size-4.5 [&_svg]:shrink-0',
              error ? 'border-input-error' : 'border-input-default',
            )}
          >
            {icon && <span className='flex text-neutral-subtle'>{icon}</span>}
            <span className='min-w-0 flex-1 truncate'>
              <SelectPrimitive.Value placeholder={placeholder} />
            </span>
            <ChevronDown
              aria-hidden='true'
              className='text-neutral-subtle group-data-[state=open]:rotate-180'
            />
          </SelectPrimitive.Trigger>
          {error && (
            <p id={errorId} className='typo-small-regular text-danger-default'>
              {error}
            </p>
          )}
        </div>
        <DropdownMenu onPointerDownOutside={handlePointerDownOutside}>
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </DropdownMenu>
      </SelectPrimitive.Root>
    </div>
  );
};
