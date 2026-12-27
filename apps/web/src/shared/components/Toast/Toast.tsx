import { CircleAlert, CircleCheck, CircleX, Info } from 'lucide-react';
import { cn } from '@/shared/lib';
import type { ToastItem, ToastType } from '@/shared/types/toast';

const ICONS: Record<ToastType, { icon: typeof Info; className: string }> = {
  Success: { icon: CircleCheck, className: 'text-primary-500' },
  Error: { icon: CircleX, className: 'text-semantic-400' },
  Info: { icon: Info, className: 'text-primary-400' },
  Warning: { icon: CircleAlert, className: 'text-warning-500' },
};

interface ToastProps extends Omit<ToastItem, 'id'> {
  onClose: () => void;
}

// Figma Components > Toast
export const Toast = ({ type, message, action, isClosing, onClose }: ToastProps) => {
  const { icon: Icon, className } = ICONS[type];

  const handleActionClick = () => {
    action?.onClick();
    onClose();
  };

  return (
    // 아래에서 올라오며 나타나고, 닫힐 때는 아래로 내려가며 사라진다.
    <div
      // 사라지는 중에 액션을 누르면 이미 끝난 일을 되돌리게 되므로 막는다.
      inert={isClosing}
      className={cn(
        'flex w-100 max-w-[calc(100vw-32px)] items-center gap-3 rounded-xl bg-neutral-800 px-4 py-3.5 shadow-lg transition-[translate,opacity] duration-300 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none',
        { 'translate-y-4 opacity-0': isClosing },
      )}
    >
      <Icon aria-hidden='true' className={cn('size-5 shrink-0', className)} />
      <p className='min-w-0 flex-1 typo-caption-medium text-on-primary-default'>{message}</p>
      {action && (
        <button
          type='button'
          onClick={handleActionClick}
          className='shrink-0 typo-caption-medium text-primary-400'
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
