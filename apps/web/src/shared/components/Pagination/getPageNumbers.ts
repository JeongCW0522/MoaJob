// 현재 페이지가 가운데 오도록 최대 visibleCount 개의 페이지 번호를 고른다.
export const getPageNumbers = (page: number, totalPages: number, visibleCount = 5) => {
  const count = Math.min(visibleCount, totalPages);
  const lastStart = totalPages - count + 1;
  const start = Math.min(Math.max(page - Math.floor(count / 2), 1), lastStart);

  return Array.from({ length: count }, (_, index) => start + index);
};
