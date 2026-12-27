import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ViewMode } from '@/features/dash/types/viewMode';

// 새로고침해도 고른 보기 방식이 남도록 localStorage 에 저장한다.
export const useViewModeStore = create(
  persist((): { viewMode: ViewMode } => ({ viewMode: 'list' }), { name: 'jobViewMode' }),
);
