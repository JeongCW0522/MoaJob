import type { CommonResponse } from '@/shared/types/commonResponse';

export type JobStatus =
  | 'planned'
  | 'applied'
  | 'document'
  | 'first'
  | 'second'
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
  // 마감 처리됐는지. 지원한 공고는 마감돼도 status 가 합격 단계나 applied 다.
  isClosed: boolean;
  url: string;
  // 등록일(YYYY-MM-DD). 타임라인 막대의 시작일이다.
  createdAt: string;
  // 지원일(YYYY-MM-DD). 아직 지원하지 않았으면 null. 상시 채용 막대의 끝이다.
  appliedDate: string | null;
};

export type ResponseJobs = CommonResponse<Job[]>;
