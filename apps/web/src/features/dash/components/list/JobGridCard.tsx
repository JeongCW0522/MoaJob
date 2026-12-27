'use client';

import { useSortable } from '@dnd-kit/sortable';
import Link from 'next/link';
import { ExternalLink, Trash2 } from 'lucide-react';
import { JobDragHandle } from '@/features/dash/components/list/JobDragHandle';
import { JOB_STATUS } from '@/features/dash/constants/jobStatus';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';
import type { Job } from '@/shared/types/job';
import { getDdayBadge } from '@/shared/utils/dday';

interface JobGridCardProps {
  job: Job;
  isSortable: boolean;
  onDelete: (job: Job) => void;
}

// Figma Composite > JobGridCard, 모바일은 Mobile > MobileJobGridCard
export const JobGridCard = ({ job, isSortable, onDelete }: JobGridCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id, disabled: !isSortable });
  const isExpired = job.status === 'closed';
  const status = JOB_STATUS[job.status];
  const dday = getDdayBadge(job.dday);

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        transition,
      }}
      className={cn(
        'relative flex min-w-0 flex-col gap-2 rounded-[16px] border border-default bg-surface-card px-3 pt-2.5 pb-3 shadow-sm transition-colors hover:bg-neutral-100 lg:gap-3 lg:pt-3 lg:pb-5 lg:pl-5',
        isDragging && 'z-10 opacity-40',
        'motion-reduce:transition-none!',
      )}
    >
      {/* 뒤에 오는 상세 링크 영역이 카드 전체를 덮으므로 링크·삭제 버튼을 그 위로 올린다. */}
      <div className='flex items-center'>
        <div className='-ml-0.5 flex flex-1 items-center gap-0.5 lg:-ml-1.5 lg:gap-1'>
          {isSortable && <JobDragHandle ref={setActivatorNodeRef} {...attributes} {...listeners} />}
          <Badge dot color={status.color}>
            {status.label}
          </Badge>
        </div>
        <a
          href={job.url}
          target='_blank'
          rel='noreferrer'
          aria-label={`${job.company} 공고 열기`}
          className={cn(
            'relative z-1 flex size-7 shrink-0 items-center justify-center transition max-lg:w-6',
            isExpired ? 'text-neutral-disabled' : 'text-primary-default hover:text-primary-hover',
          )}
        >
          <ExternalLink aria-hidden='true' className='size-4.5' />
        </a>
        <Button
          variant='Danger'
          icon={<Trash2 />}
          aria-label={`${job.company} 공고 삭제`}
          className='relative z-1 max-lg:-mr-1.5 max-lg:h-7 max-lg:w-6'
          onClick={() => onDelete(job)}
        />
      </div>

      <div className='flex flex-col gap-0.5 lg:pr-2'>
        <p className='truncate typo-small-regular text-neutral-subtle'>{job.company}</p>
        {/* 카드 전체를 누르면 상세로 가도록 링크 영역을 카드 크기로 넓힌다. */}
        <Link
          href={`/jobs/${job.id}`}
          className={cn(
            'line-clamp-2 min-h-[2lh] typo-caption-medium break-keep wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:underline lg:text-body',
            isExpired ? 'text-neutral-disabled' : 'text-neutral-default',
          )}
        >
          {job.position}
        </Link>
      </div>

      <div className='mt-auto flex gap-2 max-lg:flex-col lg:items-center lg:pr-2'>
        <div className='flex flex-1 flex-wrap gap-1 lg:gap-1.5'>
          <Badge>{job.source}</Badge>
          <Badge color={isExpired ? 'Neutral' : 'Primary'}>{job.employmentType}</Badge>
        </div>
        <div className='flex shrink-0 items-center gap-1.5'>
          <span
            className={cn(
              'typo-caption-regular whitespace-nowrap',
              isExpired ? 'text-neutral-disabled' : 'text-neutral-default',
            )}
          >
            {job.dueDate ?? '상시 채용'}
          </span>
          {job.dueDate && (
            <Badge size='s' color={dday.color}>
              {dday.label}
            </Badge>
          )}
        </div>
      </div>
    </li>
  );
};
