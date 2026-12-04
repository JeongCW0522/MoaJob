import { describe, expect, it } from 'vitest';
import { getDateFromString, getDateLabel, getDateString } from './date';

describe('date', () => {
  it('YYYY-MM-DD 를 로컬 날짜로 읽고 같은 문자열로 되돌린다', () => {
    const date = getDateFromString('2026-01-05');

    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 0, 5]);
    expect(getDateString(date)).toBe('2026-01-05');
  });

  it('화면용 날짜는 시간 없이 요일과 함께 보여 준다', () => {
    expect(getDateLabel(new Date(2026, 11, 6))).toBe('2026.12.06 (일)');
  });
});
