import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useDropOrder } from '@/shared/hooks/useDropOrder';

it('놓은 순서를 바로 보여 주고, 서버 목록이 바뀌면 그 목록을 쓴다', () => {
  const { result, rerender } = renderHook(({ items }) => useDropOrder(items), {
    initialProps: { items: [1, 2, 3] },
  });

  act(() => result.current.updateItems([2, 1, 3]));
  expect(result.current.items).toEqual([2, 1, 3]);

  // 저장에 실패해 서버 순서로 되돌아온 경우
  rerender({ items: [1, 2, 3] });
  expect(result.current.items).toEqual([1, 2, 3]);
});
