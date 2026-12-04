import { Check, ChevronRight, Clock, FilePenLine, Pencil } from 'lucide-react';
import type { Todo, TodoType } from '@/features/dash/types/todo';
import { cn } from '@/shared/lib';

const TODO_ICON: Record<TodoType, { icon: typeof Clock; className: string }> = {
  deadline: { icon: Clock, className: 'bg-status-warning-bg text-status-warning-text' },
  result: { icon: Pencil, className: 'bg-status-info-bg text-primary-default' },
  retro: { icon: FilePenLine, className: 'bg-status-info-bg text-primary-default' },
};

interface TodoPanelProps {
  todos: Todo[];
}

// Figma Composite > DashboardSidePanel "이번 주 할 일"
export const TodoPanel = ({ todos }: TodoPanelProps) => {
  return (
    <section className='flex flex-col gap-2 rounded-[16px] bg-surface-card px-4 py-5 shadow-sm'>
      <h2 className='flex items-center gap-2 px-1 text-body leading-normal font-bold text-neutral-default'>
        <Check aria-hidden='true' className='size-4.5' />
        이번 주 할 일
        <span className='rounded-full bg-status-info-bg px-2 text-small leading-normal font-bold text-status-info-text'>
          {todos.length}
        </span>
      </h2>
      <ul className='flex flex-col gap-0.5'>
        {todos.map(({ id, type, title, description }) => {
          const { icon: Icon, className } = TODO_ICON[type];

          return (
            <li key={id}>
              {/* TODO(mock): 공고 상세 화면이 생기면 그 공고로 이동한다. */}
              <button
                type='button'
                className='flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition hover:bg-action-ghost-hover'
              >
                <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', className)}>
                  <Icon aria-hidden='true' className='size-4' />
                </span>
                <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                  <span className='truncate typo-caption-medium text-neutral-default'>{title}</span>
                  <span
                    className={cn(
                      'truncate typo-small-regular',
                      type === 'deadline' ? 'text-status-warning-text' : 'text-neutral-subtle',
                    )}
                  >
                    {description}
                  </span>
                </span>
                <ChevronRight aria-hidden='true' className='size-4 shrink-0 text-neutral-subtle' />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
