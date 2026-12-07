import type { Job, JobStatus } from '@/features/dash/types/job';
import type { TimelineBar, TimelineTone } from '@/features/dash/types/timeline';
import { getDateFromString, getDday } from '@/shared/utils/date';

const ENDED: JobStatus[] = ['closed', 'final', 'rejected'];
// getDdayBadge 의 Warning 기준(D-7)과 맞춘다.
const SOON_DAYS = 7;

const getTone = ({ status, dday }: Job): TimelineTone => {
  if (ENDED.includes(status) || (dday !== null && dday < 0)) return 'done';
  if (dday !== null && dday <= SOON_DAYS) return 'soon';
  return 'progress';
};

// 막대는 등록일에서 마감일까지다. 상시 채용은 기간 끝까지 그린다.
export const getTimelineBars = (jobs: Job[], windowStart: Date, days: number, today: Date) => {
  const offset = getDday(windowStart, today);

  const bars = jobs.flatMap<TimelineBar>((job) => {
    const start = getDday(getDateFromString(job.createdAt), today) - offset;
    const end = job.dday === null ? days - 1 : job.dday - offset;
    if (end < 0 || start > days - 1) return [];

    return [
      {
        job,
        startIndex: Math.max(start, 0),
        endIndex: Math.min(end, days - 1),
        tone: getTone(job),
      },
    ];
  });

  return bars.toSorted((a, b) => a.startIndex - b.startIndex);
};
