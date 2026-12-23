import { expect, it } from 'vitest';
import { restrictToList } from './SortableList';

const getY = (y: number) =>
  restrictToList({
    transform: { x: 0, y, scaleX: 1, scaleY: 1 },
    draggingNodeRect: { top: 200, bottom: 270 },
    containerNodeRect: { top: 100, bottom: 500 },
  } as Parameters<typeof restrictToList>[0]).y;

it('끄는 항목은 목록의 위아래 끝에서 멈춘다', () => {
  expect(getY(50)).toBe(50);
  expect(getY(9999)).toBe(230);
  expect(getY(-9999)).toBe(-100);
});
