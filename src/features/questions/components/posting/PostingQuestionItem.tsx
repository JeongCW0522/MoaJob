import { Badge } from '@/shared/components/Badge/Badge';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import { cn } from '@/shared/lib';
import type { JobQuestion } from '@/shared/types/question';

interface PostingQuestionItemProps {
  question: JobQuestion;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

// Figma 면접 질문 > 공고에서 가져오기 > Item
export const PostingQuestionItem = ({
  question,
  checked,
  onCheckedChange,
}: PostingQuestionItemProps) => {
  const category = QUESTION_CATEGORIES.find((item) => item.value === question.category);

  return (
    <li
      className={cn(
        'flex rounded-lg border p-3 transition-colors',
        checked ? 'border-primary-300 bg-primary-100' : 'border-subtle',
      )}
    >
      <Checkbox
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className='min-w-0 flex-1 gap-3'
      >
        <span className='flex items-center gap-3'>
          {/* 선택된 항목 배경이 Primary 배지 배경과 같은 색이라 배지를 흰 배경으로 띄운다. */}
          <Badge
            color={category?.color}
            className={cn(checked && category?.color === 'Primary' && 'bg-surface-card')}
          >
            {category?.label}
          </Badge>
          <span className='typo-caption-medium'>{question.question}</span>
        </span>
      </Checkbox>
    </li>
  );
};
