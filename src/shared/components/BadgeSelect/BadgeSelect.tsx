'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Badge, type BadgeColor } from '@/shared/components/Badge/Badge';
import { DropdownMenu } from '@/shared/components/DropdownMenu/DropdownMenu';
import { MenuItem } from '@/shared/components/DropdownMenu/MenuItem';

type BadgeOption<T extends string> = {
  value: T;
  label: string;
  color: BadgeColor;
};

interface BadgeSelectProps<T extends string> {
  options: BadgeOption<T>[];
  value: T;
  onChange: (value: T) => void;
  'aria-label': string;
}

// 질문을 쓰는 중에는 카테고리 배지를 눌러 카테고리를 바꾼다.
export const BadgeSelect = <T extends string>({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
}: BadgeSelectProps<T>) => {
  const selected = options.find((option) => option.value === value);

  return (
    <SelectPrimitive.Root value={value} onValueChange={(next) => onChange(next as T)}>
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className='shrink-0 cursor-pointer rounded-sm outline-none focus-visible:shadow-focus-ring'
      >
        <Badge color={selected?.color}>{selected?.label}</Badge>
      </SelectPrimitive.Trigger>
      <DropdownMenu className='w-40'>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </DropdownMenu>
    </SelectPrimitive.Root>
  );
};
