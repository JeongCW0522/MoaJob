import type { SelectionStage, StageResult } from '@/generated/prisma/client.js';

const STAGE_ORDER: SelectionStage[] = ['document', 'assignment', 'first', 'second', 'final'];

export type JobStatus = 'planned' | 'applied' | SelectionStage | 'rejected' | 'closed';

/** 한국 날짜(YYYY-MM-DD). 서버가 UTC 로 돌아도 오늘을 한국 기준으로 본다. */
export const toKstDate = (date: Date) =>
  date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

/** `@db.Date` 칸은 UTC 자정으로 오므로 날짜 부분만 쓴다. */
export const toDateString = (date: Date) => date.toISOString().slice(0, 10);

/** 마감일 − 오늘. 상시 채용이면 null, 지났으면 음수. */
export const getDday = (dueDate: Date | null, now = new Date()) =>
  dueDate && (dueDate.getTime() - Date.parse(toKstDate(now))) / 86_400_000;

// 불합격·최종 합격으로 끝난 결과는 마감 처리보다 앞선다. 마감 처리는 결과가 끝나지 않은 공고를 닫는다.
export const getStatus = (job: {
  appliedDate: Date | null;
  isClosed: boolean;
  stages: { stage: SelectionStage; result: StageResult }[];
}): JobStatus => {
  if (job.stages.some(({ result }) => result === 'Fail')) return 'rejected';
  const passed = STAGE_ORDER.filter((stage) =>
    job.stages.some((item) => item.stage === stage && item.result === 'Pass'),
  );
  const lastPassed = passed.at(-1);
  if (lastPassed === 'final') return 'final';
  if (job.isClosed) return 'closed';
  if (lastPassed) return lastPassed;
  return job.appliedDate ? 'applied' : 'planned';
};
