import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Select } from '@/shared/components/Select/Select';

const options = [
  { value: 'a', label: '가' },
  { value: 'b', label: '나' },
];

const getTrigger = () => screen.getByRole('combobox', { hidden: true });

// Radix 는 메뉴가 열린 다음 틱부터 바깥 터치를 듣는다.
const openMenu = async () => {
  fireEvent.click(getTrigger());
  await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
  expect(getTrigger()).toHaveAttribute('aria-expanded', 'true');
};

describe('Select', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn().mockReturnValue(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('열린 상태에서 트리거를 터치하면 닫힌 채로 남고, 다음 터치에 다시 열린다', async () => {
    render(<Select options={options} value='a' aria-label='공고' />);
    await openMenu();

    // 열려 있는 동안 트리거는 pointer-events 가 막혀 pointerdown 이 html 에 닿는다.
    fireEvent.pointerDown(document.documentElement, { pointerType: 'touch' });
    fireEvent.click(getTrigger());
    expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');

    fireEvent.pointerDown(getTrigger(), { pointerType: 'touch' });
    fireEvent.click(getTrigger());
    expect(getTrigger()).toHaveAttribute('aria-expanded', 'true');
  });
});
