import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useDeleteJob } from '@/shared/hooks/useDeleteJob';

vi.mock('@/shared/api/deleteJob', () => ({ deleteJob: vi.fn().mockResolvedValue({}) }));

test('공고를 삭제하면 그 공고의 상세 캐시만 오래된 것으로 표시한다', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(['job', 1], {});
  client.setQueryData(['job', 2], {});
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useDeleteJob(), { wrapper });

  await act(() => result.current.mutateAsync(1));

  expect(client.getQueryState(['job', 1])?.isInvalidated).toBe(true);
  expect(client.getQueryState(['job', 2])?.isInvalidated).toBe(false);
});
