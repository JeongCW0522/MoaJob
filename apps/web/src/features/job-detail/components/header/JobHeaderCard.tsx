import { ExternalLink, Trash2 } from 'lucide-react';
import { JobDetailDeco } from '@/assets';
import type { JobDetail } from '@/features/job-detail/types/jobDetail';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { getDateFromString, getDateLabel, getDday } from '@/shared/utils/date';
import { getDdayBadge } from '@/shared/utils/dday';
import { getStageSummary } from '@/features/job-detail/utils/stage';

const getDueBadge = (job: JobDetail) => {
  if (job.isClosed) return getDdayBadge(-1);
  if (!job.dueDate) return { label: '상시 채용', color: 'Primary' as const };
  const dueDate = getDateFromString(job.dueDate);
  const badge = getDdayBadge(getDday(dueDate));
  // 2026.12.06 (일) 에서 연도를 뺀 12.06 (일)
  return { ...badge, label: `${badge.label} · ${getDateLabel(dueDate).slice(5)} 마감` };
};

interface JobHeaderCardProps {
  job: JobDetail;
  onDelete: () => void;
}

// Figma 공고 상세 > HeaderCard
export const JobHeaderCard = ({ job, onDelete }: JobHeaderCardProps) => {
  const due = getDueBadge(job);
  const summary = getStageSummary(job.stages);

  return (
    <section className='relative flex items-center gap-4 overflow-hidden rounded-[16px] bg-linear-to-r from-primary-100 via-[#fbf9ff] via-60% to-[#eee6ff] px-7 py-6 shadow-sm max-lg:flex-wrap max-lg:gap-x-2 max-lg:px-4 max-lg:py-5'>
      <JobDetailDeco
        aria-hidden='true'
        className='absolute top-0 right-0 max-lg:[&>circle:last-child]:hidden'
      />
      <div className='relative flex min-w-0 flex-1 flex-col gap-1.5 max-lg:basis-full'>
        <p className='typo-body-medium text-neutral-subtle'>{job.company}</p>
        <h1 className='typo-headline-bold text-neutral-default lg:truncate'>{job.position}</h1>
        {/* 카드 배경이 연보라 그라데이션이라 배지 배경을 흰색으로 띄운다. */}
        <div className='flex gap-1.5 pt-1.5 max-lg:flex-wrap'>
          <Badge className='bg-surface-card'>{job.source}</Badge>
          <Badge color='Primary'>{job.employmentType}</Badge>
          <Badge color={due.color} className='border border-default'>
            {due.label}
          </Badge>
          <Badge dot color={summary.color}>
            {summary.label}
          </Badge>
        </div>
      </div>
      <Button
        variant='Outline'
        size='m'
        icon={<ExternalLink />}
        onClick={() => window.open(job.url, '_blank', 'noopener,noreferrer')}
        className='relative max-lg:flex-1'
      >
        원문 공고 보기
      </Button>
      <Button
        variant='Danger'
        size='m'
        icon={<Trash2 />}
        aria-label='공고 삭제'
        onClick={onDelete}
        className='relative'
      />
    </section>
  );
};
