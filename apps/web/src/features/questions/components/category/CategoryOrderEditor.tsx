'use client';

import { useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { CategoryOrderItem } from '@/features/questions/components/category/CategoryOrderItem';
import { useBankCategoryMutations } from '@/features/questions/hooks/useBankCategoryMutations';
import { Button } from '@/shared/components/Button/Button';
import { SortableList } from '@/shared/components/SortableList/SortableList';
import type { BankCategory } from '@/shared/types/questionBank';

interface CategoryOrderEditorProps {
  categories: BankCategory[];
  onClose: () => void;
}

// Figma 면접 질문 > 카테고리 순서 편집. '전체' 는 늘 맨 위라 목록에 넣지 않는다.
export const CategoryOrderEditor = ({ categories, onClose }: CategoryOrderEditorProps) => {
  const [orderedIds, setOrderedIds] = useState(() => categories.map(({ id }) => id));
  const { updateOrder } = useBankCategoryMutations();

  // 편집하는 동안 오른쪽에서 카테고리를 추가·삭제해도 맞도록 지금 있는 카테고리만 쓴다.
  const ids = [
    ...orderedIds.filter((id) => categories.some((category) => category.id === id)),
    ...categories.map(({ id }) => id).filter((id) => !orderedIds.includes(id)),
  ];

  const handleReorder = (activeId: number, overId: number) =>
    setOrderedIds(arrayMove(ids, ids.indexOf(activeId), ids.indexOf(overId)));

  return (
    <>
      <p className='flex h-9 items-center pb-2 pl-2 typo-caption-medium text-neutral-subtle'>
        순서 편집
      </p>
      <SortableList
        itemLabel='카테고리를'
        ids={ids}
        onReorder={handleReorder}
        className='flex flex-col gap-2'
      >
        {ids.map((id) => (
          <CategoryOrderItem key={id} category={categories.find((item) => item.id === id)!} />
        ))}
      </SortableList>
      <div className='flex gap-2 pt-3 *:flex-1'>
        <Button variant='Outline' disabled={updateOrder.isPending} onClick={onClose}>
          취소
        </Button>
        <Button
          disabled={updateOrder.isPending}
          onClick={() => updateOrder.mutate(ids, { onSuccess: onClose })}
        >
          저장
        </Button>
      </div>
    </>
  );
};
