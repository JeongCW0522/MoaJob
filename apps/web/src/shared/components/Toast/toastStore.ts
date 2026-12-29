import { create } from 'zustand';
import type { ToastItem } from '@/shared/types/toast';

const TOAST_DURATION = 3000;
// Toast 의 duration-300 과 같아야 한다.
const CLOSE_DURATION = 300;

interface ToastStore {
  toasts: ToastItem[];
  createToast: (toast: Omit<ToastItem, 'id'>) => void;
  deleteToast: (id: number) => void;
}

let nextId = 0;

// 어느 화면에서든 토스트를 띄울 수 있어야 해서 전역 store 로 둔다.
export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],
  createToast: (toast) => {
    const id = nextId++;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      // 액션을 눌러 이미 닫힌 토스트면 onExpire 를 부르지 않는다.
      const expired = get().toasts.find((item) => item.id === id && !item.isClosing);
      if (!expired) return;
      expired.onExpire?.();
      get().deleteToast(id);
    }, TOAST_DURATION);
  },
  // 사라지는 애니메이션이 끝난 뒤에 지운다.
  deleteToast: (id) => {
    set((state) => ({
      toasts: state.toasts.map((toast) =>
        toast.id === id ? { ...toast, isClosing: true } : toast,
      ),
    }));
    setTimeout(
      () => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
      CLOSE_DURATION,
    );
  },
}));

export const createToast = (toast: Omit<ToastItem, 'id'>) =>
  useToastStore.getState().createToast(toast);
