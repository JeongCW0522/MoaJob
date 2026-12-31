import type { Job, JobStatus } from '@/shared/types/job';
import type { TimelineBar, TimelineTone } from '@/features/dash/types/timeline';
import { getDateFromString, getDday } from '@/shared/utils/date';

const NOT_APPLIED: JobStatus[] = ['planned', 'closed'];
// 할 일의 마감 기준(D-7)보다 좁게, 정말 급한 공고만 강조한다.
const SOON_DAYS = 3;

const getTone = ({ isClosed, dday }: Job): TimelineTone => {
  if (isClosed || (dday !== null && dday < 0)) return 'done';
  if (dday !== null && dday <= SOON_DAYS) return 'soon';
  return 'progress';
};

// 상시 채용은 마감일이 있는 공고 뒤에 둔다.
const getDeadlineRank = ({ job }: TimelineBar) => job.dday ?? Number.MAX_SAFE_INTEGER;

// 지원할 공고를 고르는 곳이라 이미 지원한 공고는 뺀다.
// 막대는 등록일에서 마감일까지다. 상시 채용은 기간 끝까지 그린다.
export const getTimelineBars = (jobs: Job[], windowStart: Date, days: number, today: Date) => {
  const offset = getDday(windowStart, today);

  const bars = jobs.flatMap<TimelineBar>((job) => {
    if (!NOT_APPLIED.includes(job.status)) return [];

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

  // 마감된 공고는 맨 뒤로 보낸다.
  return bars.toSorted(
    (a, b) =>
      Number(a.tone === 'done') - Number(b.tone === 'done') ||
      getDeadlineRank(a) - getDeadlineRank(b) ||
      a.startIndex - b.startIndex,
  );
};
