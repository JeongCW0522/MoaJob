import { create } from 'zustand';
import type { ToastItem } from '@/shared/types/toast';

const TOAST_DURATION = 3000;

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
    setTimeout(() => get().deleteToast(id), TOAST_DURATION);
  },
  deleteToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

export const createToast = (toast: Omit<ToastItem, 'id'>) => useToastStore.getState().createToast(toast);
