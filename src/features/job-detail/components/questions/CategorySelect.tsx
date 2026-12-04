import * as SelectPrimitive from '@radix-ui/react-select';
import { Badge } from '@/shared/components/Badge/Badge';
import { DropdownMenu } from '@/shared/components/DropdownMenu/DropdownMenu';
import { MenuItem } from '@/shared/components/DropdownMenu/MenuItem';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import type { QuestionCategory } from '@/shared/types/question';

interface CategorySelectProps {
  value: QuestionCategory;
  onChange: (value: QuestionCategory) => void;
}

// 질문 작성 중에는 카테고리 배지를 눌러 카테고리를 바꾼다.
export const CategorySelect = ({ value, onChange }: CategorySelectProps) => {
  const category = QUESTION_CATEGORIES.find((item) => item.value === value);

  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={(next) => onChange(next as QuestionCategory)}
    >
      <SelectPrimitive.Trigger
        aria-label='질문 카테고리'
        className='shrink-0 cursor-pointer rounded-sm outline-none focus-visible:shadow-focus-ring'
      >
        <Badge color={category?.color}>{category?.label}</Badge>
      </SelectPrimitive.Trigger>
      <DropdownMenu className='w-40'>
        {QUESTION_CATEGORIES.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </DropdownMenu>
    </SelectPrimitive.Root>
  );
};
