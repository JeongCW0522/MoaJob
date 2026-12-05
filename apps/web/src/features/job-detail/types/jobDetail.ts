import type { StageResults } from '@/features/job-detail/types/selectionStage';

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
};
