import type { CommonResponse } from '@/shared/types/commonResponse';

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

export type ResponseBankCategory = CommonResponse<BankCategory>;
export type ResponseBankCategories = CommonResponse<BankCategory[]>;
export type ResponseBankQuestion = CommonResponse<BankQuestion>;
export type ResponseBankQuestions = CommonResponse<BankQuestion[]>;

// 공고의 질문을 질문 은행으로 복사한다. categoryName 을 보내면 새 카테고리를 만든다.
export type ImportJobQuestionsRequest = {
  jobQuestionIds: number[];
  withAnswer?: boolean;
} & ({ categoryId: number } | { categoryName: string });
