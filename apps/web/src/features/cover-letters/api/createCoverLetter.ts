import type {
  CoverLetterDraft,
  ResponseCoverLetter,
} from '@/features/cover-letters/types/coverLetters';
import { axiosInstance } from '@/shared/lib/api';

export const createCoverLetter = async (
  jobId: number,
  draft: CoverLetterDraft,
): Promise<ResponseCoverLetter> => {
  const { data } = await axiosInstance.post<ResponseCoverLetter>(
    `/jobs/${jobId}/cover-letters`,
    draft,
  );

  return data;
};
