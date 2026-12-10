import { create } from 'zustand';

// axios 인터셉터는 React 밖이라 props 로 모달을 열 수 없어서 전역 store 로 둔다.
export const useSessionExpiredStore = create(() => ({ isExpired: false }));
