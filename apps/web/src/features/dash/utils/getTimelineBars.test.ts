import { describe, expect, it } from 'vitest';
import type { Job } from '@/shared/types/job';
import { getTimelineBars } from './getTimelineBars';

const today = new Date(2026, 11, 7);
const windowStart = new Date(2026, 11, 1);

const createJob = (job: Partial<Job>): Job => ({
  id: 1,
  company: '토스',
  position: 'FE',
  source: '원티드',
  employmentType: '정규직',
  dueDate: null,
  dday: 10,
  status: 'applied',
  isClosed: false,
  url: '',
  createdAt: '2026-12-03',
  appliedDate: null,
  ...job,
});

describe('getTimelineBars', () => {
  it('등록일부터 마감일까지 칸을 잡는다', () => {
    const [bar] = getTimelineBars([createJob({ dday: 5 })], windowStart, 21, today);

    // 12.3 은 2번 칸, 12.12(오늘+5) 는 11번 칸이다. D-3 보다 멀어 아직 임박이 아니다.
    expect(bar).toMatchObject({ startIndex: 2, endIndex: 11, tone: 'progress' });
  });

  it('마감 3일 이내면 soon 이다', () => {
    const [bar] = getTimelineBars([createJob({ dday: 3 })], windowStart, 21, today);

    expect(bar.tone).toBe('soon');
  });

  it('지원한 상시 채용은 지원일에 끝난다', () => {
    const [bar] = getTimelineBars(
      [createJob({ dday: null, appliedDate: '2026-12-05' })],
      windowStart,
      21,
      today,
    );

    expect(bar).toMatchObject({ startIndex: 2, endIndex: 4 });
  });

  it('기간 밖으로 나간 부분은 자르고, 상시 채용은 끝까지 그린다', () => {
    const [bar] = getTimelineBars(
      [createJob({ createdAt: '2026-11-20', dday: null })],
      windowStart,
      21,
      today,
    );

    expect(bar).toMatchObject({ startIndex: 0, endIndex: 20, tone: 'progress' });
  });

  it('지원한 공고도 마감 처리되면 done 이다', () => {
    const [bar] = getTimelineBars([createJob({ isClosed: true })], windowStart, 21, today);

    expect(bar.tone).toBe('done');
  });

  it('기간과 겹치지 않는 공고는 빼고, 끝난 공고는 done 으로 둔다', () => {
    const bars = getTimelineBars(
      [
        createJob({ id: 1, createdAt: '2026-11-01', dday: -8 }),
        createJob({ id: 2, createdAt: '2026-11-01', dday: -3, status: 'final' }),
      ],
      windowStart,
      21,
      today,
    );

    expect(bars.map(({ job, tone }) => [job.id, tone])).toEqual([[2, 'done']]);
  });
});
