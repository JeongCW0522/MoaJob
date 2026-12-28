import type { CommonResponse } from '@/shared/types/commonResponse';
import type { JobStatus } from '@/shared/types/job';

// 등록한 공고가 모두 온다. 목록에는 isAdded 인 공고만 두고, 지원 전인 공고는 직접 빼고 다시 넣는다.
export type CoverLetterJob = {
  jobId: number;
  company: string;
  position: string;
  dday: number | null;
  status: JobStatus;
  questionCount: number;
  isAdded: boolean;
};

export type CoverLetterJobChanges = {
  addedIds: number[];
  removedIds: number[];
};

export type CoverLetter = {
  id: number;
  question: string;
  answer: string;
};

export type CoverLetterDraft = Omit<CoverLetter, 'id'>;

// 'new' 는 목록 맨 아래에서 새 문항을 쓰는 중이라는 뜻이다.
export type EditingCoverLetterId = number | 'new' | null;

export type ResponseCoverLetterJobs = CommonResponse<CoverLetterJob[]>;
export type ResponseCoverLetters = CommonResponse<CoverLetter[]>;
export type ResponseCoverLetter = CommonResponse<CoverLetter>;
