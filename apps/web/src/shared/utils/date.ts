const WEEKDAYS = '일월화수목금토';

const getDateParts = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0'));

// 서버의 YYYY-MM-DD 를 UTC 가 아닌 로컬 날짜로 읽는다. new Date('2026-12-06') 은 UTC 자정이 된다.
export const getDateFromString = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// 서버로 보낼 YYYY-MM-DD
export const getDateString = (date: Date) => getDateParts(date).join('-');

// 화면에 보일 2026.12.06 (일)
export const getDateLabel = (date: Date) => `${getDateParts(date).join('.')} (${WEEKDAYS[date.getDay()]})`;

const DAY = 24 * 60 * 60 * 1000;

// 오늘부터 마감일까지 남은 날 수. 지난 날짜는 음수다.
export const getDday = (date: Date, today = new Date()) => {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((date.getTime() - start.getTime()) / DAY);
};
