'use client';

import { useId, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Calendar } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { ko } from 'react-day-picker/locale';
import { CalendarChevron } from './CalendarChevron';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { cn } from '@/shared/lib';
import { getDateLabel } from '@/shared/utils/date';

interface DatePickerProps {
  label?: string;
  value?: Date;
  onChange: (date?: Date) => void;
  placeholder?: string;
  disabled?: boolean;
  // 달력 아래에 상시 채용 체크를 둔다. 켜면 날짜가 없는 값을 상시 채용으로 본다.
  hasAlwaysOpen?: boolean;
}

// 시안은 Select(Icon=calendar) 지만 날짜는 캘린더에서 고른다. 트리거는 Select 와 같은 모양이다.
export const DatePicker = ({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  hasAlwaysOpen,
}: DatePickerProps) => {
  const triggerId = useId();
  const [open, setOpen] = useState(false);
  const [lastDate, setLastDate] = useState<Date>();

  const handleSelect = (date?: Date) => {
    // 고른 날짜를 다시 누르면 date 가 없다. 상시 채용은 체크로만 바꾸므로 그대로 닫는다.
    if (date || !hasAlwaysOpen) onChange(date);
    setOpen(false);
  };

  // 체크를 풀면 체크하기 전 날짜로 되돌린다. 처음부터 상시 채용이었으면 날짜를 골라야 풀린다.
  const handleAlwaysOpenChange = () => {
    if (value) {
      setLastDate(value);
      onChange(undefined);
    } else if (lastDate) {
      onChange(lastDate);
    }
  };

  return (
    <div className='flex w-full flex-col gap-2'>
      {label && (
        <label htmlFor={triggerId} className='typo-caption-medium text-neutral-default'>
          {label}
        </label>
      )}
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          id={triggerId}
          disabled={disabled}
          className='flex h-11 w-full items-center gap-2 overflow-hidden rounded-lg border border-input-default bg-surface-card px-3 text-left typo-body-regular text-neutral-default outline-none transition-colors focus-visible:shadow-focus-ring disabled:border-input-disabled disabled:bg-neutral-100 data-[state=open]:border-[1.5px] data-[state=open]:border-input-focus [&_svg]:size-4.5 [&_svg]:shrink-0 [&_svg]:text-neutral-subtle'
        >
          <Calendar aria-hidden='true' />
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              !value && !hasAlwaysOpen && 'text-neutral-disabled',
            )}
          >
            {value ? getDateLabel(value) : hasAlwaysOpen ? '상시 채용' : placeholder}
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align='start'
            sideOffset={4}
            className='z-50 rounded-xl border border-subtle bg-surface-card p-3 shadow-lg outline-none'
          >
            <DayPicker
              mode='single'
              locale={ko}
              selected={value}
              onSelect={handleSelect}
              defaultMonth={value}
              components={{ Chevron: CalendarChevron }}
              classNames={{
                root: 'typo-caption-regular text-neutral-default',
                months: 'relative',
                month: 'flex flex-col gap-2',
                month_caption: 'flex h-8 items-center justify-center typo-body-medium',
                nav: 'absolute inset-x-0 top-0 flex justify-between',
                button_previous:
                  'flex size-8 items-center justify-center rounded-lg text-neutral-subtle transition-colors hover:bg-action-ghost-hover [&_svg]:size-5',
                button_next:
                  'flex size-8 items-center justify-center rounded-lg text-neutral-subtle transition-colors hover:bg-action-ghost-hover [&_svg]:size-5',
                month_grid: 'border-collapse',
                weekday: 'size-9 typo-small-regular text-neutral-subtle',
                day: 'p-0 text-center',
                day_button:
                  'size-9 rounded-lg outline-none transition-colors hover:bg-action-ghost-hover focus-visible:shadow-focus-ring',
                today: 'font-bold text-primary-default',
                selected:
                  '[&>button]:bg-action-primary-default [&>button]:text-on-primary-default [&>button]:hover:bg-action-primary-hover',
                outside: 'text-neutral-disabled',
              }}
            />
            {hasAlwaysOpen && (
              <div className='mt-3 border-t border-subtle pt-3'>
                <Checkbox checked={!value} onChange={handleAlwaysOpenChange}>
                  마감일 없음 (상시 채용)
                </Checkbox>
              </div>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
};
