import { useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMyProfile } from '@/shared/api/getMyProfile';

const subscribe = () => () => {};

export const useMyProfile = () => {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['me'],
    queryFn: getMyProfile,
    select: (response) => response.data,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // 헤더가 먼저 hydration 되어 받은 정보를 아직 hydration 중인 페이지가 쓰면 서버 HTML(로딩)과 달라진다.
  // 그래서 hydration 이 끝날 때까지는 서버와 같이 로딩으로 본다.
  const isHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return {
    data: isHydrated ? data : undefined,
    isPending: !isHydrated || isPending,
    isError,
    error,
  };
};
