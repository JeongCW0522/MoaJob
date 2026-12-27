import type { CoverLetterJobChanges } from '@/features/cover-letters/types/coverLetters';
import { axiosInstance } from '@/shared/lib/api';
import type { CommonResponse } from '@/shared/types/commonResponse';

export const updateCoverLetterJobs = async (
  changes: CoverLetterJobChanges,
): Promise<CommonResponse<null>> => {
  const { data } = await axiosInstance.patch<CommonResponse<null>>('/cover-letters/jobs', changes);

  return data;
};
