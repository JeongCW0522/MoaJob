import type { CoverLetter, ResponseCoverLetter } from '@/features/cover-letters/types/coverLetters';
import { axiosInstance } from '@/shared/lib/api';

export const updateCoverLetter = async (
  jobId: number,
  { id, ...draft }: CoverLetter,
): Promise<ResponseCoverLetter> => {
  const { data } = await axiosInstance.patch<ResponseCoverLetter>(
    `/jobs/${jobId}/cover-letters/${id}`,
    draft,
  );

  return data;
};
