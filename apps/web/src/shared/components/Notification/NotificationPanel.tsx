import { NotificationItem } from '@/shared/components/Notification/NotificationItem';
import { cn } from '@/shared/lib';
import type { Notification } from '@/shared/types/notification';
import { getTimeAgo } from '@/shared/utils/date';

interface NotificationPanelProps {
  id: string;
  notifications: Notification[];
  isPending: boolean;
  onSelect: (notification: Notification) => void;
  onReadAll: () => void;
}

// Figma Composite > NotificationPanel. popover 로 열어 바깥 클릭·Esc 닫기를 브라우저에 맡긴다.
export const NotificationPanel = ({
  id,
  notifications,
  isPending,
  onSelect,
  onReadAll,
}: NotificationPanelProps) => {
  const hasUnread = notifications.some((notification) => !notification.read);

  return (
    <div
      id={id}
      popover='auto'
      // 시안처럼 패널 오른쪽 끝을 벨 오른쪽 끝에 맞춘다. anchor 를 모르는 브라우저는 화면 오른쪽에 붙는다.
      // 모바일에서는 화면 양옆에 16px 만 남기고 채운다.
      className='fixed inset-auto inset-x-4 top-15 m-0 w-auto flex-col overflow-hidden rounded-2xl border border-subtle bg-surface-card shadow-lg open:flex [position-anchor:--notification-bell] lg:right-5 lg:left-auto lg:w-95 lg:supports-[right:anchor(right)]:right-[anchor(right)]'
    >
      <div className='flex items-center px-5 py-4'>
        <h2 className='flex-1 typo-subtitle-medium text-neutral-default'>알림</h2>
        <button
          type='button'
          disabled={!hasUnread || isPending}
          onClick={onReadAll}
          className='typo-caption-medium text-primary-default transition hover:text-primary-hover disabled:text-primary-disabled'
        >
          모두 읽음
        </button>
      </div>
      {notifications.length === 0 && (
        <p className='py-10 text-center typo-caption-regular text-neutral-subtle'>
          아직 받은 알림이 없어요
        </p>
      )}
      <ul className='max-h-100 overflow-y-auto'>
        {notifications.map((notification) => (
          // 안 읽은 알림은 연보라 배경이라 border/subtle 이 묻혀서 Primary/200 으로 긋는다.
          <li
            key={notification.id}
            className={cn(
              'not-last:border-b',
              notification.read ? 'border-subtle' : 'border-primary-200',
            )}
          >
            <NotificationItem
              message={notification.message}
              time={getTimeAgo(notification.createdAt)}
              read={notification.read}
              onClick={() => onSelect(notification)}
            />
          </li>
        ))}
      </ul>
      <p className='border-t border-subtle py-3 text-center typo-small-regular text-neutral-disabled'>
        알림은 30일 동안 보관돼요
      </p>
    </div>
  );
};
