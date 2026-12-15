import { getTodo } from '@/todos/services/todos.service.js';

// 한국 12-15 08:00. UTC 날짜로 세면 하루 어긋난다.
const now = new Date('2026-12-14T23:00:00Z');
const job = (patch: Partial<Parameters<typeof getTodo>[0]> = {}) => ({
  dueDate: null,
  appliedDate: null,
  isClosed: false,
  retrospect: '',
  stages: [{ stage: 'document', result: 'Pending' }] as Parameters<typeof getTodo>[0]['stages'],
  ...patch,
});

describe('getTodo', () => {
  it('마감이 D-7 ~ D-0 이고 지원하지 않았으면 deadline', () => {
    expect(getTodo(job({ dueDate: new Date('2026-12-22') }), now)).toEqual({
      type: 'deadline',
      description: '마감 D-7 · 아직 지원하지 않았어요',
    });
    expect(getTodo(job({ dueDate: new Date('2026-12-15') }), now)?.type).toBe('deadline');
    expect(getTodo(job({ dueDate: new Date('2026-12-23') }), now)).toBeNull();
    expect(getTodo(job({ dueDate: new Date('2026-12-14') }), now)).toBeNull();
    expect(getTodo(job({ dueDate: new Date('2026-12-20'), isClosed: true }), now)).toBeNull();
  });

  it('지원 후 14일이 지났는데 결과가 대기면, 마감 처리됐어도 result', () => {
    const applied = job({ appliedDate: new Date('2026-12-01'), isClosed: true });
    expect(getTodo(applied, now)).toEqual({
      type: 'result',
      description: '지원 후 14일 지남 · 결과를 입력해 주세요',
    });
    expect(getTodo(job({ appliedDate: new Date('2026-12-02') }), now)).toBeNull();
    expect(
      getTodo({ ...applied, stages: [{ stage: 'document', result: 'Pass' }] }, now),
    ).toBeNull();
  });

  it('결과가 났는데 회고가 비어 있으면 retro', () => {
    const rejected = job({ stages: [{ stage: 'first', result: 'Fail' }] });
    expect(getTodo(rejected, now)?.description).toBe('불합격 · 회고를 남겨보세요');
    expect(getTodo({ ...rejected, retrospect: '배운 점' }, now)).toBeNull();
  });
});
