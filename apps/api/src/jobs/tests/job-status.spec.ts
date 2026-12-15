import { getDday, getStatus } from '@/jobs/utils/job-status.js';

const job = (patch: Partial<Parameters<typeof getStatus>[0]> = {}) => ({
  appliedDate: null,
  isClosed: false,
  stages: [],
  ...patch,
});

describe('getStatus', () => {
  it('지원일이 없으면 planned, 있으면 applied', () => {
    expect(getStatus(job())).toBe('planned');
    expect(getStatus(job({ appliedDate: new Date('2026-11-26') }))).toBe('applied');
  });

  it('마지막으로 합격한 단계를 준다', () => {
    const stages = [
      { stage: 'first', result: 'Pass' },
      { stage: 'document', result: 'Pass' },
      { stage: 'second', result: 'Pending' },
    ] as const;
    expect(getStatus(job({ stages: [...stages] }))).toBe('first');
  });

  it('불합격이 있으면 rejected 이고, 마감 처리보다 앞선다', () => {
    expect(
      getStatus(job({ isClosed: true, stages: [{ stage: 'document', result: 'Fail' }] })),
    ).toBe('rejected');
  });

  it('마감 처리돼도 합격 단계와 지원 여부를 주고, 지원하지 않은 공고만 closed 다', () => {
    expect(getStatus(job({ isClosed: true, stages: [{ stage: 'final', result: 'Pass' }] }))).toBe(
      'final',
    );
    expect(
      getStatus(job({ isClosed: true, stages: [{ stage: 'document', result: 'Pass' }] })),
    ).toBe('document');
    expect(getStatus(job({ isClosed: true, appliedDate: new Date('2026-11-26') }))).toBe('applied');
    expect(getStatus(job({ isClosed: true }))).toBe('closed');
  });
});

describe('getDday', () => {
  // 한국 12-14 08:00 (UTC 12-13 23:00). UTC 날짜로 세면 하루 어긋난다.
  const now = new Date('2026-12-13T23:00:00Z');

  it('마감일 − 한국 오늘', () => {
    expect(getDday(new Date('2026-12-17'), now)).toBe(3);
    expect(getDday(new Date('2026-12-14'), now)).toBe(0);
    expect(getDday(new Date('2026-12-12'), now)).toBe(-2);
  });

  it('상시 채용은 null', () => {
    expect(getDday(null, now)).toBeNull();
  });
});
