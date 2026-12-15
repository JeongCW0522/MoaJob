import type { CommonResponse } from '@/shared/types/commonResponse';
import type { JobQuestion } from '@/shared/types/question';

// 질문을 가져오거나 보낼 수 있는 공고
export type Posting = {
  id: number;
  company: string;
  position: string;
  questions: JobQuestion[];
};

// 'new' 는 목록 맨 위에서 새 질문을 쓰는 중이라는 뜻이다.
export type EditingQuestionId = number | 'new' | null;

export type CategoryFormMode = 'create' | 'rename';

export type ResponsePostings = CommonResponse<Posting[]>;
