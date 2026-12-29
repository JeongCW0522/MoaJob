import type { ComponentProps } from 'react';
import { cva } from 'class-variance-authority';
import { CircleAlert, Clock } from 'lucide-react';
import { cn } from '@/shared/lib';

const notificationItemVariants = cva('flex w-full items-start gap-3 px-4 py-[14px] text-left', {
  variants: {
    read: { true: 'bg-surface-card', false: 'bg-primary-100' },
  },
});

const iconWrapVariants = cva(
  'flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4',
  {
    variants: {
      read: {
        true: 'bg-status-neutral-bg text-status-neutral-text',
        false: 'bg-status-warning-bg text-status-warning-text',
      },
    },
  },
);

interface NotificationItemProps extends ComponentProps<'button'> {
  message: string;
  time: string;
  read: boolean;
}

// Figma Components > NotificationItem. 누르면 공고 상세로 이동하고 읽음 처리한다(onClick 에서).
export const NotificationItem = ({
  message,
  time,
  read,
  className,
  type = 'button',
  ...props
}: NotificationItemProps) => {
  return (
    <button type={type} className={cn(notificationItemVariants({ read }), className)} {...props}>
      <span className={iconWrapVariants({ read })}>
        {read ? <CircleAlert aria-hidden='true' /> : <Clock aria-hidden='true' />}
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-1'>
        <span
          className={cn('typo-caption-regular', {
            'text-neutral-subtle': read,
            'text-neutral-default': !read,
          })}
        >
          {message}
        </span>
        <span className='typo-small-regular text-neutral-disabled'>{time}</span>
      </span>
      {!read && (
        <span className='size-2 shrink-0 rounded-full bg-primary-600'>
          <span className='sr-only'>읽지 않음</span>
        </span>
      )}
    </button>
  );
};
