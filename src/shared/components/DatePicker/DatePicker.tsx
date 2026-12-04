'use client';

import { useId, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Calendar } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { ko } from 'react-day-picker/locale';
import { CalendarChevron } from './CalendarChevron';
import { cn } from '@/shared/lib';

const WEEKDAYS = '일월화수목금토';

const getDateLabel = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}.${month}.${day} (${WEEKDAYS[date.getDay()]})`;
};

interface DatePickerProps {
  label?: string;
  value?: Date;
  onChange: (date?: Date) => void;
  placeholder: string;
  disabled?: boolean;
}

// 시안은 Select(Icon=calendar) 지만 날짜는 캘린더에서 고른다. 트리거는 Select 와 같은 모양이다.
export const DatePicker = ({ label, value, onChange, placeholder, disabled }: DatePickerProps) => {
  const triggerId = useId();
  const [open, setOpen] = useState(false);

  const handleSelect = (date?: Date) => {
    onChange(date);
    setOpen(false);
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
          <span className={cn('min-w-0 flex-1 truncate', !value && 'text-neutral-disabled')}>
            {value ? getDateLabel(value) : placeholder}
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
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
};
