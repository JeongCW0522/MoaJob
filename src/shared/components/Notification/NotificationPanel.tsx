import { NotificationItem } from '@/shared/components/Notification/NotificationItem';
import { cn } from '@/shared/lib';
import type { Notification } from '@/shared/types/notification';

interface NotificationPanelProps {
  id: string;
  notifications: Notification[];
  onRead: (id: number) => void;
  onReadAll: () => void;
}

// Figma Composite > NotificationPanel. popover 로 열어 바깥 클릭·Esc 닫기를 브라우저에 맡긴다.
export const NotificationPanel = ({
  id,
  notifications,
  onRead,
  onReadAll,
}: NotificationPanelProps) => {
  const hasUnread = notifications.some((notification) => !notification.read);

  return (
    <div
      id={id}
      popover='auto'
      // 시안처럼 패널 오른쪽 끝을 벨 오른쪽 끝에 맞춘다. anchor 를 모르는 브라우저는 화면 오른쪽에 붙는다.
      className='fixed inset-auto top-15 right-5 m-0 w-95 flex-col overflow-hidden rounded-2xl border border-subtle bg-surface-card shadow-lg open:flex [position-anchor:--notification-bell] supports-[right:anchor(right)]:right-[anchor(right)]'
    >
      <div className='flex items-center px-5 py-4'>
        <h2 className='flex-1 typo-subtitle-medium text-neutral-default'>알림</h2>
        <button
          type='button'
          disabled={!hasUnread}
          onClick={onReadAll}
          className='typo-caption-medium text-primary-default transition hover:text-primary-hover disabled:text-primary-disabled'
        >
          모두 읽음
        </button>
      </div>
      <ul>
        {notifications.map(({ id: notificationId, message, time, read }) => (
          // 안 읽은 알림은 연보라 배경이라 border/subtle 이 묻혀서 Primary/200 으로 긋는다.
          <li
            key={notificationId}
            className={cn('not-last:border-b', read ? 'border-subtle' : 'border-primary-200')}
          >
            {/* TODO(mock): 공고 상세 화면이 생기면 그 공고로 이동한다. */}
            <NotificationItem
              message={message}
              time={time}
              read={read}
              onClick={() => onRead(notificationId)}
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
