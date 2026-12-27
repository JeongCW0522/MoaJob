import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { Badge, type BadgeColor } from '@/shared/components/Badge/Badge';
import { cn } from '@/shared/lib';
import type { JobStatus } from '@/shared/types/job';

const DOCUMENT_PASSED = { label: '서류 합격', color: 'Success' } as const;

// 지원 예정과 지원하지 않고 마감된 공고에는 배지를 붙이지 않는다.
const STATUS_BADGE: Partial<Record<JobStatus, { label: string; color: BadgeColor }>> = {
  applied: { label: '지원 완료', color: 'Primary' },
  document: DOCUMENT_PASSED,
  assignment: DOCUMENT_PASSED,
  first: DOCUMENT_PASSED,
  second: DOCUMENT_PASSED,
  final: { label: '합격', color: 'Success' },
  rejected: { label: '불합격', color: 'Danger' },
};

interface JobItemProps {
  job: CoverLetterJob;
  isActive: boolean;
  onClick: () => void;
}

// Figma Components > CoverLetterJobItem
export const JobItem = ({ job, isActive, onClick }: JobItemProps) => {
  const badge = STATUS_BADGE[job.status];

  return (
    <button
      type='button'
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        // 안쪽 sr-only(absolute)가 스크롤 목록 밖으로 나가 페이지를 늘리지 않게 relative 를 둔다.
        'relative flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-left outline-none transition-colors focus-visible:shadow-focus-ring',
        isActive ? 'bg-action-ghost-selected' : 'hover:bg-action-ghost-hover',
      )}
    >
      <span className='flex h-5 w-full items-center gap-2'>
        <span className='min-w-0 flex-1 truncate typo-small-regular text-neutral-subtle'>
          {job.company}
        </span>
        {badge && (
          <Badge size='s' color={badge.color}>
            {badge.label}
          </Badge>
        )}
      </span>
      <span className='flex w-full items-center gap-2'>
        <span
          className={cn(
            'min-w-0 flex-1 truncate typo-caption-medium',
            isActive ? 'text-primary-default' : 'text-neutral-default',
          )}
        >
          {job.position}
        </span>
        <span className='typo-small-regular text-neutral-disabled'>
          {job.questionCount}
          <span className='sr-only'>문항</span>
        </span>
      </span>
    </button>
  );
};
