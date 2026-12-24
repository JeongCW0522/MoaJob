import type { ComponentProps } from 'react';
import Link from 'next/link';
import { ExternalLink, Trash2 } from 'lucide-react';
import type { Job, JobStatus } from '@/shared/types/job';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';
import { getDdayBadge } from '@/shared/utils/dday';

type BadgeColor = ComponentProps<typeof Badge>['color'];

const JOB_STATUS: Record<JobStatus, { label: string; color: BadgeColor }> = {
  planned: { label: '지원 예정', color: 'Neutral' },
  applied: { label: '지원 완료', color: 'Primary' },
  document: { label: '서류 합격', color: 'Primary' },
  first: { label: '1차 합격', color: 'Primary' },
  second: { label: '2차 합격', color: 'Primary' },
  assignment: { label: '과제 합격', color: 'Primary' },
  final: { label: '최종 합격', color: 'Success' },
  rejected: { label: '불합격', color: 'Danger' },
  closed: { label: '마감', color: 'Neutral' },
};

interface JobListProps {
  jobs: Job[];
  onDelete: (job: Job) => void;
}

// Figma Composite > JobList (JobListHeader + JobRow). 모바일에서는 같은 요소를 order 로 다시 놓아 JobCard 모양으로 만든다.
export const JobList = ({ jobs, onDelete }: JobListProps) => {
  return (
    <section
      aria-label='공고 목록'
      className='overflow-hidden rounded-[16px] bg-surface-card shadow-sm border border-default'
    >
      <div
        aria-hidden='true'
        className='flex h-10 items-center gap-3 max-lg:hidden bg-primary-100 px-4 typo-small-medium text-neutral-subtle'
      >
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
              className='relative flex h-16 items-center gap-3 border-b border-subtle bg-surface-card px-4 transition hover:bg-neutral-100 max-lg:h-auto max-lg:flex-wrap max-lg:gap-x-1.5 max-lg:gap-y-0.5 max-lg:pt-3.5 max-lg:pr-2 max-lg:pb-2'
            >
              <div className='flex min-w-0 flex-1 flex-col gap-0.5 max-lg:contents'>
                <p className='truncate typo-small-regular text-neutral-subtle max-lg:order-1 max-lg:min-w-0 max-lg:flex-1'>
                  {job.company}
                </p>
                {/* 행 전체를 누르면 상세로 가도록 링크 영역을 행 크기로 넓힌다. */}
                <Link
                  href={`/jobs/${job.id}`}
                  className={cn(
                    'truncate typo-body-medium outline-none max-lg:order-3 max-lg:w-full max-lg:pr-2 after:absolute after:inset-0 focus-visible:underline',
                    isExpired ? 'text-neutral-disabled' : 'text-neutral-default',
                  )}
                >
                  {job.position}
                </Link>
              </div>
              <div className='w-24 shrink-0 max-lg:order-5 max-lg:w-auto'>
                <Badge>{job.source}</Badge>
              </div>
              <div className='w-20 shrink-0 max-lg:order-6 max-lg:w-auto'>
                <Badge color={isExpired ? 'Neutral' : 'Primary'}>{job.employmentType}</Badge>
              </div>
              <div className='flex w-30 shrink-0 items-center gap-1.5 max-lg:order-2 max-lg:mr-2 max-lg:w-auto'>
                {job.dueDate && (
                  <span
                    className={cn(
                      'typo-caption-regular whitespace-nowrap',
                      isExpired ? 'text-neutral-disabled' : 'text-neutral-default',
                    )}
                  >
                    {job.dueDate}
                  </span>
                )}
                {/* 상시 채용은 날짜 없이 뱃지만 두므로 같은 행의 다른 뱃지와 크기를 맞춘다. */}
                <Badge size={job.dueDate ? 's' : 'm'} color={dday.color}>
                  {dday.label}
                </Badge>
              </div>
              <div className='w-24 shrink-0 max-lg:order-4 max-lg:w-auto'>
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
                  'relative flex w-8 shrink-0 justify-center transition max-lg:order-7 max-lg:-mr-2.5 max-lg:ml-auto max-lg:size-7 max-lg:items-center',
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
                className='relative max-lg:order-8'
                onClick={() => onDelete(job)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
};
