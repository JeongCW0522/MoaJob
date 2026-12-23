import type { CommonResponse } from '@/shared/types/commonResponse';

export type QuestionCategory = 'company' | 'personality' | 'tech' | 'resume';

// 공고에 정리한 면접 예상 질문
export type JobQuestion = {
  id: number;
  category: QuestionCategory;
  question: string;
  answer: string;
};

export type ResponseJobQuestion = CommonResponse<JobQuestion>;
export type ResponseJobQuestions = CommonResponse<JobQuestion[]>;

// 질문 은행의 질문을 공고로 복사한다.
export type ImportBankQuestionsRequest = {
  jobId: number;
  bankQuestionIds: number[];
  category: QuestionCategory;
};
