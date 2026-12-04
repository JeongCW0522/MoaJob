import type { QuestionCategory } from '@/shared/types/question';
import type { StageResults } from '@/shared/types/selectionStage';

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

export type JobQuestion = {
  id: number;
  category: QuestionCategory;
  question: string;
  answer: string;
};

export type BankCategory = {
  id: number;
  name: string;
};

export type BankQuestion = {
  id: number;
  categoryId: number;
  question: string;
  answer: string;
};
