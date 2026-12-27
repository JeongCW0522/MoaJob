'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode, useState } from 'react';

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  // 렌더마다 QueryClient가 새로 만들어지는 것 방지
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // 1분 안에는 다시 부르지 않으므로, 데이터를 바꾸는 mutation 은 관련 쿼리를 꼭 invalidate 한다.
          queries: { staleTime: 60 * 1000, gcTime: 10 * 60 * 1000 },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}

      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
};
