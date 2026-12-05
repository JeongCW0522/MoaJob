export type QuestionCategory = 'company' | 'personality' | 'tech';

// 공고에 정리한 면접 예상 질문
export type JobQuestion = {
  id: number;
  category: QuestionCategory;
  question: string;
  answer: string;
};
