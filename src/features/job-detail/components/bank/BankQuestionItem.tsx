import type { BankQuestion } from '@/features/job-detail/types/jobDetail';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { cn } from '@/shared/lib';

interface BankQuestionItemProps {
  question: BankQuestion;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

// Figma 질문 은행에서 가져오기 > Item
export const BankQuestionItem = ({ question, checked, onCheckedChange }: BankQuestionItemProps) => {
  return (
    <li
      className={cn(
        'flex items-center gap-3 rounded-lg border p-3 transition-colors',
        checked ? 'border-primary-300 bg-primary-100' : 'border-subtle',
      )}
    >
      <Checkbox
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className='min-w-0 flex-1'
      >
        <span className='typo-caption-medium'>{question.question}</span>
      </Checkbox>
      <span className='typo-small-regular text-neutral-subtle'>
        {question.answer ? '답변 있음' : '답변 없음'}
      </span>
    </li>
  );
};
