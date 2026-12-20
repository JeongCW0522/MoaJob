'use client';

import { cn } from '@/shared/lib';
import { Toast } from './Toast';
import { useToastStore } from './toastStore';

// 화면 하단 가운데에 토스트를 쌓아 보여 준다(시안 기준 모바일 32px, 데스크톱 24px 위). 루트 레이아웃에 한 번만 둔다.
// 모바일에서는 탭 바가 있으면 그 16px 위로, 공고 추가 버튼이 있으면 그 12px 위로 올리고, 하단 시트가 열려 있으면 가려지지 않게 화면 위에 띄운다.
export const Toaster = () => {
  const toasts = useToastStore((state) => state.toasts);
  const deleteToast = useToastStore((state) => state.deleteToast);

  return (
    <div
      role='status'
      aria-live='polite'
      className={cn(
        'fixed bottom-8 left-1/2 z-60 flex -translate-x-1/2 flex-col gap-2 lg:bottom-6',
        'max-lg:in-[body:has([data-tab-bar]):not(:has([data-vaul-drawer][data-state=open]))]:bottom-20',
        'max-lg:in-[body:has([data-tab-bar]):has([data-mobile-add-button]):not(:has([data-vaul-drawer][data-state=open]))]:bottom-37!',
        'max-lg:in-[body:has([data-vaul-drawer][data-state=open])]:top-4 max-lg:in-[body:has([data-vaul-drawer][data-state=open])]:bottom-auto',
      )}
    >
      {toasts.map(({ id, ...toast }) => (
        <Toast key={id} {...toast} onClose={() => deleteToast(id)} />
      ))}
    </div>
  );
};
