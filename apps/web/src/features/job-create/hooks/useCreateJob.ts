import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createJob } from '@/features/job-create/api/createJob';

export const useCreateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createJob,
    onSuccess: () => {
      for (const key of ['todos', 'me']) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
      return queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
};
