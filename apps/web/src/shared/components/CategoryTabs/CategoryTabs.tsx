import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { cn } from '@/shared/lib';
import type { BankCategory, BankQuestion } from '@/shared/types/questionBank';

interface CategoryTabsProps {
  categories: BankCategory[];
  questions: BankQuestion[];
  // undefined 는 '전체'
  activeId?: number;
  onSelect: (id?: number) => void;
  className?: string;
}

// 새로 만든 카테고리처럼 화면 밖에서 선택된 탭을 보이는 곳으로 가져온다.
const updateScroll = (tab: HTMLButtonElement | null) =>
  tab?.scrollIntoView({ block: 'nearest', inline: 'center' });

// Figma 모바일 면접 질문 > CategoryTabs. 데스크톱의 세로 카테고리 목록을 대신하는 가로 스크롤 탭
export const CategoryTabs = ({
  categories,
  questions,
  activeId,
  onSelect,
  className,
}: CategoryTabsProps) => {
  return (
    <div className={cn('hide-scrollbar flex gap-2 overflow-x-auto', className)}>
      <FilterTab
        ref={activeId === undefined ? updateScroll : undefined}
        selected={activeId === undefined}
        count={questions.length}
        onClick={() => onSelect(undefined)}
      >
        전체
      </FilterTab>
      {categories.map(({ id, name }) => (
        <FilterTab
          key={id}
          ref={activeId === id ? updateScroll : undefined}
          selected={activeId === id}
          count={questions.filter((question) => question.categoryId === id).length}
          onClick={() => onSelect(id)}
        >
          {name}
        </FilterTab>
      ))}
    </div>
  );
};
