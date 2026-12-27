'use client';

import { useState } from 'react';
import { ArrowUpDown, Plus } from 'lucide-react';
import { CategoryOrderEditor } from '@/features/questions/components/category/CategoryOrderEditor';
import { Button } from '@/shared/components/Button/Button';
import { CategoryItem } from '@/shared/components/CategoryItem/CategoryItem';
import type { BankCategory, BankQuestion } from '@/shared/types/questionBank';

interface CategoryPanelProps {
  categories: BankCategory[];
  questions: BankQuestion[];
  // undefined 는 '전체'
  activeId?: number;
  onSelect: (id?: number) => void;
  onAdd: () => void;
}

// Figma 면접 질문 > CategoryPanel
export const CategoryPanel = ({
  categories,
  questions,
  activeId,
  onSelect,
  onAdd,
}: CategoryPanelProps) => {
  const [isEditingOrder, setIsEditingOrder] = useState(false);

  return (
    <nav
      aria-label='질문 카테고리'
      className='flex w-61 shrink-0 max-lg:hidden flex-col gap-0.5 rounded-[16px] bg-surface-card px-3 pt-4 pb-3 shadow-sm'
    >
      {isEditingOrder ? (
        <CategoryOrderEditor categories={categories} onClose={() => setIsEditingOrder(false)} />
      ) : (
        <>
          <div className='flex items-center gap-1 pb-2 pl-2'>
            <p className='flex-1 typo-caption-medium text-neutral-subtle'>카테고리</p>
            {categories.length > 1 && (
              <Button
                variant='Ghost'
                size='s'
                icon={<ArrowUpDown />}
                aria-label='카테고리 순서 편집'
                onClick={() => setIsEditingOrder(true)}
              />
            )}
            <Button
              variant='Ghost'
              size='s'
              icon={<Plus />}
              aria-label='카테고리 추가'
              onClick={onAdd}
            />
          </div>
          <CategoryItem
            label='전체'
            count={questions.length}
            isActive={activeId === undefined}
            onClick={() => onSelect(undefined)}
          />
          {categories.map((category) => (
            <CategoryItem
              key={category.id}
              label={category.name}
              count={questions.filter((question) => question.categoryId === category.id).length}
              isActive={activeId === category.id}
              onClick={() => onSelect(category.id)}
            />
          ))}
          <div className='border-t border-subtle pt-2'>
            <Button variant='Ghost' size='m' icon={<Plus />} onClick={onAdd} className='w-full'>
              카테고리 추가
            </Button>
          </div>
        </>
      )}
    </nav>
  );
};
