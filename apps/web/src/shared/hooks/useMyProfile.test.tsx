import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { useMyProfile } from '@/shared/hooks/useMyProfile';

const Name = () => {
  const { data } = useMyProfile();
  return <p>{data?.name ?? '로딩'}</p>;
};

const getApp = (client: QueryClient) => (
  <QueryClientProvider client={client}>
    <Name />
  </QueryClientProvider>
);

it('hydration 전에 정보가 도착해도 서버 HTML 과 어긋나지 않는다', async () => {
  const container = document.createElement('div');
  container.innerHTML = renderToString(getApp(new QueryClient()));
  expect(container.textContent).toBe('로딩');

  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(['me'], { data: { name: '홍길동' } });
  const onRecoverableError = vi.fn();
  await act(async () => {
    hydrateRoot(container, getApp(client), { onRecoverableError });
  });

  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(container.textContent).toBe('홍길동');
});
