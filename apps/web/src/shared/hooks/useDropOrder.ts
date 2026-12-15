import { useState } from 'react';

// React Query 캐시를 바꿔도 화면에는 한 박자 늦게 전달되어, 놓은 항목이 이전 자리로 잠깐 튄다.
// 그래서 놓은 순서를 state 로 바로 보여 주고, 캐시가 바뀌면(저장·실패 모두) 캐시 값을 쓴다.
export const useDropOrder = <T>(items: T[]) => {
  const [drop, setDrop] = useState<{ from: T[]; items: T[] }>();

  return {
    items: drop?.from === items ? drop.items : items,
    updateItems: (next: T[]) => setDrop({ from: items, items: next }),
  };
};
