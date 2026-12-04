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

export type CreateJobRequest = JobDraft & { url: string };

export type JobForm = {
  company: string;
  position: string;
  source: string;
  // 빈 문자열이면 Select 가 placeholder 를 보여 준다.
  employmentType: string;
  dueDate?: Date;
  isAlwaysOpen: boolean;
};
