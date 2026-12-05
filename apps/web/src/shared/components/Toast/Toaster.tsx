'use client';

import { Toast } from './Toast';
import { useToastStore } from './toastStore';

// 화면 하단 가운데에 토스트를 쌓아 보여 준다(시안 기준 모바일 32px, 데스크톱 24px 위). 루트 레이아웃에 한 번만 둔다.
export const Toaster = () => {
  const toasts = useToastStore((state) => state.toasts);
  const deleteToast = useToastStore((state) => state.deleteToast);

  return (
    <div role='status' aria-live='polite' className='fixed bottom-8 left-1/2 lg:bottom-6 z-50 flex -translate-x-1/2 flex-col gap-2'>
      {toasts.map(({ id, ...toast }) => (
        <Toast key={id} {...toast} onClose={() => deleteToast(id)} />
      ))}
    </div>
  );
};
