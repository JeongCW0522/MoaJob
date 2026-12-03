'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createToast } from '@/shared/components/Toast/toastStore';

// OAuth 실패·취소 후 ?error 로 돌아오면 에러 토스트를 한 번 띄우고 주소에서 지운다.
export const LoginErrorToast = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const hasShownRef = useRef(false);
  const hasError = searchParams.has('error');

  useEffect(() => {
    if (!hasError || hasShownRef.current) return;
    hasShownRef.current = true;
    createToast({ type: 'Error', message: '로그인에 실패했어요. 잠시 후 다시 시도해주세요' });
    router.replace(pathname);
  }, [hasError, pathname, router]);

  return null;
};
