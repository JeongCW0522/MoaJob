import type { Job, JobStatus } from '@/shared/types/job';
import type { TimelineBar, TimelineTone } from '@/features/dash/types/timeline';
import { getDateFromString, getDday } from '@/shared/utils/date';

const ENDED: JobStatus[] = ['final', 'rejected'];
// 할 일의 마감 기준(D-7)보다 좁게, 정말 급한 공고만 강조한다.
const SOON_DAYS = 3;

const getTone = ({ status, isClosed, dday }: Job): TimelineTone => {
  if (isClosed || ENDED.includes(status) || (dday !== null && dday < 0)) return 'done';
  if (dday !== null && dday <= SOON_DAYS) return 'soon';
  return 'progress';
};

// 막대는 등록일에서 마감일까지다. 상시 채용은 지원일까지, 아직 지원하지 않았으면 기간 끝까지 그린다.
export const getTimelineBars = (jobs: Job[], windowStart: Date, days: number, today: Date) => {
  const offset = getDday(windowStart, today);

  const bars = jobs.flatMap<TimelineBar>((job) => {
    const start = getDday(getDateFromString(job.createdAt), today) - offset;
    const getEnd = () => {
      if (job.dday !== null) return job.dday - offset;
      if (job.appliedDate) return getDday(getDateFromString(job.appliedDate), today) - offset;
      return days - 1;
    };
    const end = getEnd();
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
