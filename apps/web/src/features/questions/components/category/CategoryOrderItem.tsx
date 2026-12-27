'use client';

import { useSortable } from '@dnd-kit/sortable';
import { GripVertical } from 'lucide-react';
import { cn } from '@/shared/lib';
import type { BankCategory } from '@/shared/types/questionBank';

interface CategoryOrderItemProps {
  category: BankCategory;
}

// 순서만 바꾸는 항목이라 손잡이뿐 아니라 어디를 잡아도 끌린다.
export const CategoryOrderItem = ({ category }: CategoryOrderItemProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: category.id,
  });

  return (
    <li
      ref={setNodeRef}
      // 목록 안에서 위아래로만 움직이도록 가로 이동은 버린다.
      style={{
        transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined,
        transition,
      }}
      className={cn('motion-reduce:transition-none!', isDragging && 'relative z-10')}
    >
      <button
        type='button'
        {...attributes}
        {...listeners}
        className={cn(
          'flex h-10 w-full cursor-grab touch-none items-center gap-2.5 rounded-lg border border-subtle bg-surface-card px-2.5 text-left outline-none transition-shadow focus-visible:shadow-focus-ring active:cursor-grabbing',
          isDragging && 'shadow-md',
        )}
      >
        <GripVertical aria-hidden='true' className='size-5 shrink-0 text-neutral-disabled' />
        <span className='min-w-0 flex-1 truncate typo-caption-medium text-neutral-default'>
          {category.name}
        </span>
      </button>
    </li>
  );
};
