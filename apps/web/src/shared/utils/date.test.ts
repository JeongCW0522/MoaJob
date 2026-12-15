import { describe, expect, it } from 'vitest';
import { getDateFromString, getDateLabel, getDateString, getDday, getTimeAgo } from './date';

describe('date', () => {
  it('YYYY-MM-DD 를 로컬 날짜로 읽고 같은 문자열로 되돌린다', () => {
    const date = getDateFromString('2026-01-05');

    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 0, 5]);
    expect(getDateString(date)).toBe('2026-01-05');
  });

  it('화면용 날짜는 시간 없이 요일과 함께 보여 준다', () => {
    expect(getDateLabel(new Date(2026, 11, 6))).toBe('2026.12.06 (일)');
  });

  it('D-day 는 시각과 상관없이 날짜 차이로 센다', () => {
    const today = new Date(2026, 11, 3, 23, 30);

    expect(getDday(new Date(2026, 11, 6), today)).toBe(3);
    expect(getDday(new Date(2026, 11, 3), today)).toBe(0);
    expect(getDday(new Date(2026, 10, 30), today)).toBe(-3);
  });

  it('지난 시각은 오늘이면 시간으로, 그 앞은 날짜로 보여 준다', () => {
    const now = new Date(2026, 11, 3, 15, 0);
    const getLabel = (...parts: [number, number, number, number]) =>
      getTimeAgo(new Date(2026, ...parts).toISOString(), now);

    expect(getLabel(11, 3, 15, 0)).toBe('방금 전');
    expect(getLabel(11, 3, 14, 55)).toBe('5분 전');
    expect(getLabel(11, 3, 13, 0)).toBe('2시간 전');
    expect(getLabel(11, 2, 23, 0)).toBe('어제');
    expect(getLabel(10, 25, 9, 0)).toBe('11월 25일');
  });
});
