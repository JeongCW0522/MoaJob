import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TodoButtonPosition } from '@/features/dash/types/todoButtonPosition';

// 다른 화면에 다녀와도 옮겨 둔 자리가 남도록 localStorage 에 저장한다.
export const useTodoButtonStore = create(
  persist((): TodoButtonPosition => ({ side: 'left' }), { name: 'todoButtonPosition' }),
);
