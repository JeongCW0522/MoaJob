import type { ComponentProps } from 'react';
import { ExternalLink, GripVertical, Trash2 } from 'lucide-react';
import type { Job, JobStatus } from '@/features/dash/types/job';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';

type BadgeColor = ComponentProps<typeof Badge>['color'];

const JOB_STATUS: Record<JobStatus, { label: string; color: BadgeColor }> = {
  planned: { label: '지원 예정', color: 'Neutral' },
  applied: { label: '지원 완료', color: 'Primary' },
  document: { label: '서류 합격', color: 'Primary' },
  first: { label: '1차 합격', color: 'Primary' },
  assignment: { label: '과제 합격', color: 'Primary' },
  final: { label: '최종 합격', color: 'Success' },
  rejected: { label: '불합격', color: 'Danger' },
  closed: { label: '마감', color: 'Neutral' },
};

// Figma Badge 설명: D-3 이내 Danger, D-7 이내 Warning, 그 밖은 Neutral.
const getDdayBadge = (dday: Job['dday']): { label: string; color: BadgeColor } => {
  if (dday === null) return { label: '상시', color: 'Primary' };
  if (dday < 0) return { label: '마감', color: 'Neutral' };
  if (dday <= 3) return { label: `D-${dday}`, color: 'Danger' };
  if (dday <= 7) return { label: `D-${dday}`, color: 'Warning' };
  return { label: `D-${dday}`, color: 'Neutral' };
};

interface JobListProps {
  jobs: Job[];
  onDelete: (job: Job) => void;
}

// Figma Composite > JobList (JobListHeader + JobRow)
export const JobList = ({ jobs, onDelete }: JobListProps) => {
  return (
    <section
      aria-label='공고 목록'
      className='overflow-hidden rounded-[16px] bg-surface-card shadow-sm border border-default'
    >
      <div
        aria-hidden='true'
        className='flex h-10 items-center gap-3 bg-primary-100 px-4 typo-small-medium text-neutral-subtle'
      >
        <span className='w-5' />
        <span className='flex-1'>회사 / 포지션</span>
        <span className='w-24'>출처</span>
        <span className='w-20'>고용 형태</span>
        <span className='w-30'>마감일</span>
        <span className='w-24'>상태</span>
        <span className='w-8 text-center'>링크</span>
        <span className='w-9' />
      </div>

      <ul>
        {jobs.map((job) => {
          const isExpired = job.status === 'closed';
          const status = JOB_STATUS[job.status];
          const dday = getDdayBadge(job.dday);

          return (
            <li
              key={job.id}
              className='flex h-16 items-center gap-3 border-b border-subtle bg-surface-card px-4 transition hover:bg-action-ghost-hover'
            >
              <GripVertical
                aria-hidden='true'
                className='size-5 shrink-0 cursor-grab text-neutral-disabled'
              />
              <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <p className='typo-small-regular text-neutral-subtle'>{job.company}</p>
                <p
                  className={cn(
                    'truncate typo-body-medium',
                    isExpired ? 'text-neutral-disabled' : 'text-neutral-default',
                  )}
                >
                  {job.position}
                </p>
              </div>
              <div className='w-24 shrink-0'>
                <Badge>{job.source}</Badge>
              </div>
              <div className='w-20 shrink-0'>
                <Badge color={isExpired ? 'Neutral' : 'Primary'}>{job.employmentType}</Badge>
              </div>
              <div className='flex w-30 shrink-0 items-center gap-1.5'>
                <span
                  className={cn(
                    'typo-caption-regular whitespace-nowrap',
                    isExpired ? 'text-neutral-disabled' : 'text-neutral-default',
                  )}
                >
                  {job.dueDate ?? '상시 채용'}
                </span>
                <Badge size='s' color={dday.color}>
                  {dday.label}
                </Badge>
              </div>
              <div className='w-24 shrink-0'>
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
                  'flex w-8 shrink-0 justify-center transition',
                  isExpired
                    ? 'text-neutral-disabled'
                    : 'text-primary-default hover:text-primary-hover',
                )}
              >
                <ExternalLink aria-hidden='true' className='size-4.5' />
              </a>
              <Button
                variant='Danger'
                size='m'
                icon={<Trash2 />}
                aria-label={`${job.company} 공고 삭제`}
                onClick={() => onDelete(job)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
};
