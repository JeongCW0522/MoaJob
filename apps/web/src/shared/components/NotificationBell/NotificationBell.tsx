import type { ComponentProps } from 'react';
import { Bell } from 'lucide-react';
import { cn } from '@/shared/lib';

// Figma Components > NotificationBell (Unread 는 count 로 정한다)
interface NotificationBellProps extends ComponentProps<'button'> {
  count?: number;
}

export const NotificationBell = ({
  count = 0,
  className,
  type = 'button',
  ...props
}: NotificationBellProps) => {
  const hasUnread = count > 0;

  return (
    <button
      type={type}
      aria-label={hasUnread ? `알림 ${count}개` : '알림'}
      className={cn(
        'relative flex size-10 items-center justify-center rounded-lg text-neutral-subtle transition hover:bg-action-ghost-hover hover:text-neutral-hover',
        className,
      )}
      {...props}
    >
      <Bell aria-hidden='true' className='size-5.5' />
      {hasUnread && (
        <span className='absolute left-5.5 top-1 flex h-4 items-center rounded-lg border-[1.5px] border-neutral-0 bg-action-danger-default px-1 text-[10px] leading-3 font-medium text-on-primary-default'>
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  );
};
