import { useEffect, useState } from 'react';

const INPUT_DELAY = 400;

// 입력을 멈춘 뒤의 값을 돌려준다. 입력하는 도중에 검색 결과나 오류가 번쩍이지 않게 할 때 쓴다.
export const useDebouncedValue = <T>(value: T) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), INPUT_DELAY);
    return () => clearTimeout(timer);
  }, [value]);

  return debounced;
};
