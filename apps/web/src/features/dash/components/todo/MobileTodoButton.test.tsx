import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MobileTodoButton } from '@/features/dash/components/todo/MobileTodoButton';
import { useTodoButtonStore } from '@/features/dash/store/todoButtonStore';

const drag = (button: HTMLElement, x: number, y: number) => {
  fireEvent.pointerDown(button, { clientX: 20, clientY: 400 });
  fireEvent.pointerMove(button, { clientX: 20 + x, clientY: 400 + y });
  // jsdom 은 배치를 계산하지 않아 놓은 자리를 직접 알려 준다.
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(x, window.innerHeight / 4 - 48, 48, 48),
  );
  fireEvent.pointerUp(button);
  fireEvent.click(button, { detail: 1 });
};

describe('MobileTodoButton', () => {
  beforeEach(() => {
    HTMLElement.prototype.setPointerCapture = vi.fn();
    useTodoButtonStore.setState({ side: 'left', bottom: undefined });
  });

  it('끌어서 놓으면 가까운 쪽에 붙고 패널은 열리지 않는다', () => {
    render(<MobileTodoButton todos={[]} />);
    drag(screen.getByRole('button'), window.innerWidth - 60, -200);

    expect(useTodoButtonStore.getState()).toEqual({ side: 'right', bottom: 75 });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('살짝 흔들린 누르기는 자리를 옮기지 않고 패널을 연다', () => {
    render(<MobileTodoButton todos={[]} />);
    drag(screen.getByRole('button'), 3, 3);

    expect(useTodoButtonStore.getState().bottom).toBeUndefined();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('끌고 난 뒤에도 키보드로 열 수 있다', async () => {
    render(<MobileTodoButton todos={[]} />);
    drag(screen.getByRole('button'), 0, -200);
    screen.getByRole('button').focus();
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
