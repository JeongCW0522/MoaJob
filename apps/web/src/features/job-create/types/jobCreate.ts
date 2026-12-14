import type { CommonResponse } from '@/shared/types/commonResponse';

// 날짜는 서버와 YYYY-MM-DD 문자열로 주고받는다. dueDate 가 null 이면 상시 채용이다.
export type JobDraft = {
  company: string;
  position: string;
  source: string;
  employmentType: string | null;
  dueDate: string | null;
};

export type JobPreview =
  | { result: 'success'; job: JobDraft }
  | { result: 'failed'; source: string }
  | { result: 'duplicate'; jobId: number; company: string; position: string };

// 고용 형태는 미리보기에서 못 읽으면 null 이지만, 추가할 때는 꼭 골라야 한다.
export type CreateJobRequest = JobDraft & { url: string; employmentType: string };

export type ResponseJobPreview = CommonResponse<JobPreview>;

export type ResponseCreateJob = CommonResponse<{ id: number }>;

export type JobForm = {
  company: string;
  position: string;
  source: string;
  // 빈 문자열이면 Select 가 placeholder 를 보여 준다.
  employmentType: string;
  dueDate?: Date;
  isAlwaysOpen: boolean;
};
