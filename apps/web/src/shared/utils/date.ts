const WEEKDAYS = '일월화수목금토';

const getDateParts = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) =>
    String(part).padStart(2, '0'),
  );

// 서버의 YYYY-MM-DD 를 UTC 가 아닌 로컬 날짜로 읽는다. new Date('2026-12-06') 은 UTC 자정이 된다.
export const getDateFromString = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// 서버로 보낼 YYYY-MM-DD
export const getDateString = (date: Date) => getDateParts(date).join('-');

// 화면에 보일 2026.12.06 (일)
export const getDateLabel = (date: Date) =>
  `${getDateParts(date).join('.')} (${WEEKDAYS[date.getDay()]})`;

// 오늘이면 '방금 전·5분 전·2시간 전', 그 앞은 '어제·11월 25일'
export const getTimeAgo = (value: string, now = new Date()) => {
  const date = new Date(value);
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dday = getDday(day, now);
  if (dday === -1) return '어제';
  if (dday < -1) return `${date.getMonth() + 1}월 ${date.getDate()}일`;

  const minutes = Math.floor((now.getTime() - date.getTime()) / (60 * 1000));
  if (minutes < 1) return '방금 전';
  return minutes < 60 ? `${minutes}분 전` : `${Math.floor(minutes / 60)}시간 전`;
};

const DAY = 24 * 60 * 60 * 1000;

// 오늘부터 마감일까지 남은 날 수. 지난 날짜는 음수다.
export const getDday = (date: Date, today = new Date()) => {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((date.getTime() - start.getTime()) / DAY);
};
