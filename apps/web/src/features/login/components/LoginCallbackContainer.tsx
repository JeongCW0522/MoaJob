'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { updateAccessToken } from '@/shared/lib/api';
import { createToast } from '@/shared/components/Toast/toastStore';
import { JumpingMascot } from './JumpingMascot';

// 서버가 카카오 로그인을 마치고 리프레시 쿠키를 심은 뒤 이 화면으로 보낸다. 쿠키로 액세스 토큰을 받아 대시보드로 간다.
export const LoginCallbackContainer = () => {
  const router = useRouter();

  useEffect(() => {
    // 개발 모드(StrictMode)는 effect 를 두 번 실행한다. 재발급 요청은 updateAccessToken 이 하나로 합치지만
    // 결과 처리는 effect 마다 붙으므로, 정리된 앞 effect 는 결과를 무시해 토스트가 한 번만 뜨게 한다.
    let ignore = false;

    updateAccessToken()
      .then(() => {
        if (ignore) return;
        router.replace('/jobs');
        // Toaster 는 루트 layout 에 있어 화면이 바뀌어도 토스트가 남는다.
        createToast({ type: 'Success', message: '로그인에 성공했어요' });
      })
      .catch(() => {
        if (!ignore) router.replace('/login?error=oauth');
      });

    return () => {
      ignore = true;
    };
  }, [router]);

  return (
    <div className='flex min-h-dvh flex-col items-center justify-center gap-5'>
      <JumpingMascot />
      <div className='flex items-center gap-2'>
        <p role='status' className='typo-body-medium text-neutral-subtle'>
          로그인 중이에요
        </p>
        <div aria-hidden='true' className='flex gap-1 *:size-1.5 *:rounded-full'>
          <span className='bg-primary-300 motion-safe:animate-dot-jump' />
          <span className='bg-primary-400 motion-safe:animate-dot-jump motion-safe:[animation-delay:120ms]' />
          <span className='bg-primary-500 motion-safe:animate-dot-jump motion-safe:[animation-delay:240ms]' />
        </div>
      </div>
    </div>
  );
};
