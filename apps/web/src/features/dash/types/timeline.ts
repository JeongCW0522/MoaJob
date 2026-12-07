import type { Job } from '@/features/dash/types/job';

export type TimelineTone = 'progress' | 'soon' | 'done';

export type TimelineBar = {
  job: Job;
  // 기간 안의 칸 번호(0부터). 기간 밖으로 나간 부분은 잘라낸다.
  startIndex: number;
  endIndex: number;
  tone: TimelineTone;
};
