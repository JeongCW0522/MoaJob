import { useMutation } from '@tanstack/react-query';
import { getJobPreview } from '@/features/job-create/api/getJobPreview';

// 사용자가 '불러오기' 를 눌렀을 때만 요청하므로 mutation 으로 다룬다.
export const useJobPreview = () => {
  return useMutation({ mutationFn: getJobPreview });
};
