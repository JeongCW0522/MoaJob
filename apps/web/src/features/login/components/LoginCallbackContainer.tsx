'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { updateAccessToken } from '@/shared/lib/api';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { createToast } from '@/shared/components/Toast/toastStore';

// 서버가 카카오 로그인을 마치고 리프레시 쿠키를 심은 뒤 이 화면으로 보낸다. 쿠키로 액세스 토큰을 받아 대시보드로 간다.
export const LoginCallbackContainer = () => {
  const router = useRouter();

  useEffect(() => {
    updateAccessToken()
      .then(() => {
        router.replace('/');
        // Toaster 는 루트 layout 에 있어 화면이 바뀌어도 토스트가 남는다.
        createToast({ type: 'Success', message: '로그인에 성공했어요' });
      })
      .catch(() => router.replace('/login?error=oauth'));
  }, [router]);

  return (
    <div className='flex min-h-dvh flex-col items-center justify-center gap-3'>
      <Spinner className='size-8' />
      <p className='typo-body-medium text-neutral-subtle'>로그인 중이에요</p>
    </div>
  );
};
