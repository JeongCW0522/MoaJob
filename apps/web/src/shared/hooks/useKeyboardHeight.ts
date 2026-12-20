import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', onChange);
  viewport?.addEventListener('scroll', onChange);
  return () => {
    viewport?.removeEventListener('resize', onChange);
    viewport?.removeEventListener('scroll', onChange);
  };
};

const getKeyboardHeight = () => {
  const viewport = window.visualViewport;
  // 손가락으로 확대했을 때도 보이는 높이가 줄어들어 키보드로 착각하지 않게 뺀다.
  if (!viewport || viewport.scale > 1.01) return 0;
  return Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
};

// 화면 아래를 가린 모바일 키보드의 높이. 키보드가 없으면 0 이다.
export const useKeyboardHeight = () => useSyncExternalStore(subscribe, getKeyboardHeight, () => 0);
