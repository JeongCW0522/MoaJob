export type JobStatus =
  | 'planned'
  | 'applied'
  | 'document'
  | 'first'
  | 'assignment'
  | 'final'
  | 'rejected'
  | 'closed';

export type JobFilter = 'all' | 'passed' | 'rejected' | 'closed';

export type Job = {
  id: number;
  company: string;
  position: string;
  source: string;
  employmentType: string;
  dueDate: string | null;
  // null 은 상시 채용, 음수는 마감일이 지난 공고다.
  dday: number | null;
  status: JobStatus;
  url: string;
  // 등록일(YYYY-MM-DD). 타임라인 막대의 시작일이다.
  createdAt: string;
};
