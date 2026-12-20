'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Megaphone, X } from 'lucide-react';
import { TodoPanel } from '@/features/dash/components/todo/TodoPanel';
import type { Todo } from '@/features/dash/types/todo';
import { cn } from '@/shared/lib';

// 여는 버튼과 닫는 버튼이 같은 자리에 있다. 시안은 아래에서 240px 이고, 낮은 화면에서는 함께 내려온다.
const BUTTON_CLASS_NAME =
  'fixed bottom-[min(240px,30dvh)] left-0 flex size-12 items-center justify-center rounded-r-[16px] border border-l-0 border-primary-300 bg-surface-card text-primary-default shadow-md outline-none transition hover:bg-action-ghost-hover focus-visible:shadow-focus-ring [&_svg]:size-6';

interface MobileTodoButtonProps {
  todos: Todo[];
}

// Figma Components > MobileTodoButton. 모바일 대시보드에서만 왼쪽에 고정되고, 누르면 할 일이 펼쳐진다.
export const MobileTodoButton = ({ todos }: MobileTodoButtonProps) => {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label={`이번 주 할 일 ${todos.length}개 보기`}
        className={cn(BUTTON_CLASS_NAME, 'z-10 data-[state=open]:invisible lg:hidden')}
      >
        <Megaphone aria-hidden='true' />
        {todos.length > 0 && (
          <span className='absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-action-danger-default px-1.25 text-[11px] leading-none font-bold text-on-primary-default ring-2 ring-neutral-0'>
            {todos.length}
          </span>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-neutral-900/50 lg:hidden' />
        <Dialog.Content
          aria-describedby={undefined}
          className='fixed inset-x-4 bottom-[calc(min(240px,30dvh)+60px)] z-50 outline-none lg:hidden'
        >
          <Dialog.Title className='sr-only'>이번 주 할 일</Dialog.Title>
          {/* 닫기 버튼이 화면 기준으로 고정되도록 펼쳐지는 움직임은 안쪽 요소에만 준다. */}
          <div className='max-h-[calc(70dvh-76px)] origin-bottom-left overflow-y-auto rounded-[16px] transition duration-200 ease-out motion-reduce:transition-none starting:scale-75 starting:opacity-0'>
            <TodoPanel todos={todos} />
          </div>
          <Dialog.Close aria-label='할 일 닫기' className={BUTTON_CLASS_NAME}>
            <X aria-hidden='true' />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
