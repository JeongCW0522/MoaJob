import type { CommonResponse } from '@/shared/types/commonResponse';
import type { JobStatus } from '@/shared/types/job';

// 자기소개서를 정리할 공고. 문항이 없는 공고도 온다.
export type CoverLetterJob = {
  jobId: number;
  company: string;
  position: string;
  dday: number | null;
  status: JobStatus;
  questionCount: number;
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
