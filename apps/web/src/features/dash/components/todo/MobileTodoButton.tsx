'use client';

import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Megaphone, X } from 'lucide-react';
import { TodoPanel } from '@/features/dash/components/todo/TodoPanel';
import { useTodoButtonStore } from '@/features/dash/store/todoButtonStore';
import type { Todo } from '@/features/dash/types/todo';
import { cn } from '@/shared/lib';

// 손가락이 이만큼 움직이기 전까지는 누르기로 본다.
const DRAG_THRESHOLD = 6;

// 여는 버튼과 닫는 버튼이 같은 자리에 있다.
const BUTTON_CLASS_NAME =
  'fixed bottom-(--todo-bottom) flex size-12 items-center justify-center border border-primary-300 bg-surface-card text-primary-default shadow-md outline-none transition-[background-color,box-shadow] hover:bg-action-ghost-hover focus-visible:shadow-focus-ring [&_svg]:size-6';

const SIDE_CLASS_NAME = {
  left: 'left-0 rounded-r-[16px] border-l-0',
  right: 'right-0 rounded-l-[16px] border-r-0',
};

interface MobileTodoButtonProps {
  todos: Todo[];
}

// Figma Components > MobileTodoButton. 모바일 대시보드에서만 화면 옆에 붙고, 끌어서 옮기거나 눌러서 할 일을 펼친다.
export const MobileTodoButton = ({ todos }: MobileTodoButtonProps) => {
  const { side, bottom } = useTodoButtonStore();
  const [offset, setOffset] = useState<{ x: number; y: number }>();
  const startRef = useRef<{ x: number; y: number }>(undefined);
  const isDraggedRef = useRef(false);

  // 위쪽에 있으면 패널을 펼칠 자리가 없어 버튼 아래로 펼친다.
  const isUpper = bottom !== undefined && bottom > 50;
  // 시안은 아래에서 320px 이다. 헤더와 탭 바, 오른쪽에서는 공고 추가 버튼까지 가리지 않게 막는다.
  const style = {
    '--todo-bottom': `clamp(${side === 'right' ? 144 : 72}px, ${
      bottom === undefined ? 'min(320px, 40dvh)' : `${bottom}dvh`
    }, 100dvh - 112px)`,
  } as CSSProperties;

  const handlePointerDown = (event: PointerEvent) => {
    startRef.current = { x: event.clientX, y: event.clientY };
    isDraggedRef.current = false;
    // 빠르게 끌어 포인터가 버튼을 벗어나도 계속 따라오게 한다.
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!startRef.current) return;
    const x = event.clientX - startRef.current.x;
    const y = event.clientY - startRef.current.y;
    if (!isDraggedRef.current && Math.hypot(x, y) < DRAG_THRESHOLD) return;

    isDraggedRef.current = true;
    setOffset({ x, y });
  };

  const handlePointerUp = (event: PointerEvent) => {
    if (isDraggedRef.current) {
      const rect = event.currentTarget.getBoundingClientRect();
      useTodoButtonStore.setState({
        side: rect.left + rect.width / 2 < window.innerWidth / 2 ? 'left' : 'right',
        bottom: ((window.innerHeight - rect.bottom) / window.innerHeight) * 100,
      });
    }
    handleDragEnd();
  };

  const handleDragEnd = () => {
    startRef.current = undefined;
    setOffset(undefined);
  };

  // 끌고 나서 이어지는 click 으로 패널이 열리지 않게 한다. detail 이 0 이면 키보드로 누른 것이다.
  const handleClick = (event: MouseEvent) => {
    if (isDraggedRef.current && event.detail > 0) event.preventDefault();
  };

  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label={`이번 주 할 일 ${todos.length}개 보기`}
        style={{ ...style, translate: offset && `${offset.x}px ${offset.y}px` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handleDragEnd}
        onClick={handleClick}
        className={cn(
          BUTTON_CLASS_NAME,
          SIDE_CLASS_NAME[side],
          'z-10 touch-none select-none data-[state=open]:invisible lg:hidden',
          offset && 'rounded-[16px] border-x',
        )}
      >
        <Megaphone aria-hidden='true' />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/50 lg:hidden' />
        <Dialog.Content
          aria-describedby={undefined}
          style={style}
          className={cn(
            'fixed inset-x-4 z-50 outline-none lg:hidden',
            isUpper
              ? 'top-[calc(100dvh-var(--todo-bottom)+12px)]'
              : 'bottom-[calc(var(--todo-bottom)+60px)]',
          )}
        >
          <Dialog.Title className='sr-only'>이번 주 할 일</Dialog.Title>
          {/* 닫기 버튼이 화면 기준으로 고정되도록 펼쳐지는 움직임은 안쪽 요소에만 준다. */}
          <div
            className={cn(
              'overflow-y-auto rounded-[16px] transition duration-200 ease-out motion-reduce:transition-none starting:scale-75 starting:opacity-0',
              isUpper
                ? 'max-h-[calc(var(--todo-bottom)-28px)]'
                : 'max-h-[calc(100dvh-var(--todo-bottom)-76px)]',
              isUpper && side === 'left' && 'origin-top-left',
              isUpper && side === 'right' && 'origin-top-right',
              !isUpper && side === 'left' && 'origin-bottom-left',
              !isUpper && side === 'right' && 'origin-bottom-right',
            )}
          >
            <TodoPanel todos={todos} />
          </div>
          <Dialog.Close
            aria-label='할 일 닫기'
            className={cn(BUTTON_CLASS_NAME, SIDE_CLASS_NAME[side])}
          >
            <X aria-hidden='true' />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
