import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateJobDetail } from '@/features/job-detail/api/updateJobDetail';
import type {
  JobDetail,
  JobDetailUpdate,
  ResponseJobDetail,
} from '@/features/job-detail/types/jobDetail';
import { createToast } from '@/shared/components/Toast/toastStore';
import { getServerMessage } from '@/shared/utils/error';

const getUpdatedJob = (job: JobDetail, update: JobDetailUpdate): JobDetail => {
  if ('stages' in update) return { ...job, stages: { ...job.stages, ...update.stages } };
  if ('retrospect' in update) return { ...job, retrospect: update.retrospect };
  return { ...job, ...update.info };
};

// 바꾼 값을 바로 화면에 보이고 뒤에서 저장한다.
export const useUpdateJobDetail = (jobId: number) => {
  const queryClient = useQueryClient();
  const queryKey = ['job', jobId];

  const updateCache = (getJob: (job: JobDetail) => JobDetail) =>
    queryClient.setQueryData<ResponseJobDetail>(
      queryKey,
      (prev) => prev && { ...prev, data: getJob(prev.data) },
    );

  return useMutation({
    // 먼저 바꾼 값이 나중에 저장되어 덮어쓰지 않게 한 번에 하나씩 보낸다.
    scope: { id: `job-${jobId}` },
    mutationFn: (update: JobDetailUpdate) => updateJobDetail(jobId, update),
    onMutate: (update) => {
      void queryClient.cancelQueries({ queryKey });
      updateCache((job) => getUpdatedJob(job, update));
    },
    onSuccess: ({ data }) => {
      // 응답 전체를 넣으면 아직 저장을 기다리는 다른 변경이 화면에서 되돌아간다.
      updateCache((job) => ({ ...job, updatedAt: data.updatedAt }));
      for (const key of ['jobs', 'todos', 'postings', 'notifications']) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
    onError: (error) => {
      createToast({
        type: 'Error',
        message: getServerMessage(error, '변경한 내용을 저장하지 못했어요. 다시 시도해주세요'),
      });
      return queryClient.invalidateQueries({ queryKey });
    },
  });
};
