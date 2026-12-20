import { useSyncExternalStore } from 'react';

// Tailwind 의 max-lg 와 같은 기준이라 CSS 로 바꾼 화면과 함께 전환된다.
const MOBILE_QUERY = '(width < 64rem)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

// CSS 만으로 바꿀 수 없을 때(모달과 하단 시트처럼 동작이 다를 때)만 쓴다.
export const useIsMobile = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
