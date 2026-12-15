import type { StageResults } from '@/features/job-detail/types/selectionStage';
import type { CommonResponse } from '@/shared/types/commonResponse';

export type JobDetail = {
  id: number;
  url: string;
  company: string;
  position: string;
  source: string;
  employmentType: string;
  // YYYY-MM-DD. null 은 상시 채용이다.
  dueDate: string | null;
  appliedDate: string | null;
  isClosed: boolean;
  stages: StageResults;
  retrospect: string;
  // ISO 8601. 마지막으로 바뀐 시각이다.
  updatedAt: string;
};

export type ResponseJobDetail = CommonResponse<JobDetail>;

// 바꿀 수 있는 기본 정보. 공고 링크는 바꿀 수 없다.
export type JobInfo = Omit<JobDetail, 'id' | 'url' | 'stages' | 'retrospect' | 'updatedAt'>;

// 한 번에 한 묶음만 바꾼다. 묶음마다 API 가 다르다.
export type JobDetailUpdate =
  { info: Partial<JobInfo> } | { stages: Partial<StageResults> } | { retrospect: string };
