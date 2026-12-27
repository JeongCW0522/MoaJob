import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { Badge } from '@/shared/components/Badge/Badge';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { cn } from '@/shared/lib';
import { getDdayBadge } from '@/shared/utils/dday';

interface JobOptionProps {
  job: CoverLetterJob;
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}

// Figma 자기소개서 > 공고 선택 모달 > JobOption
export const JobOption = ({ job, checked, disabled, onCheckedChange }: JobOptionProps) => {
  const ddayBadge = getDdayBadge(job.dday);

  return (
    <li
      className={cn(
        'flex rounded-lg border transition-colors',
        checked ? 'border-primary-300 bg-primary-100' : 'border-subtle',
      )}
    >
      <Checkbox
        checked={checked}
        disabled={disabled}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className='min-w-0 flex-1 gap-3 p-3 [&>span:last-child]:min-w-0 [&>span:last-child]:flex-1'
      >
        <span className='flex items-center gap-3'>
          <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
            <span className='truncate typo-small-regular text-neutral-subtle'>{job.company}</span>
            <span className='truncate typo-caption-medium'>{job.position}</span>
          </span>
          <Badge size='s' color={ddayBadge.color}>
            {ddayBadge.label}
          </Badge>
        </span>
      </Checkbox>
    </li>
  );
};
