import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMockJob } from '@/features/job-create/mocks/mockJobCreate';

export const useCreateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMockJob,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
  });
};
