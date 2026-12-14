// 웹의 JobPreview(apps/web/src/features/job-create/types/jobCreate.ts)와 같은 모양이다.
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
