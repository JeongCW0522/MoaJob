'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { cva } from 'class-variance-authority';
import { GoogleIcon, KakaoIcon } from '@/assets';
import { getOAuthLoginUrl } from '@/features/login/api/getOAuthLoginUrl';
import type { SocialProvider } from '@/features/login/types/socialProvider';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

// Figma Components > SocialLoginButton. 카카오 색상은 카카오 브랜드 가이드 값이다.
const socialLoginButtonVariants = cva(
  'flex h-13 w-full items-center justify-center gap-2 rounded-xl typo-body-medium [&_svg]:size-5 transition hover:brightness-95 active:brightness-90',
  {
    variants: {
      provider: {
        Kakao: 'bg-[#fee500] text-[rgba(0,0,0,0.85)]',
        Google: 'border border-default bg-surface-card text-neutral-default',
      },
    },
  },
);

const PROVIDERS = {
  Kakao: { label: '카카오로 시작하기', icon: KakaoIcon },
  Google: { label: 'Google로 시작하기', icon: GoogleIcon },
};

interface SocialLoginButtonProps {
  provider: SocialProvider;
}

export const SocialLoginButton = ({ provider }: SocialLoginButtonProps) => {
  const { label, icon: Icon } = PROVIDERS[provider];
  const { getIsPolicyAgreed } = useLocalStorage();

  // 이 브라우저에서 이미 동의했으면 동의 화면을 건너뛴다.
  const handleClick = (event: MouseEvent) => {
    if (!getIsPolicyAgreed()) return;
    event.preventDefault();
    window.location.assign(getOAuthLoginUrl(provider));
  };

  return (
    <Link
      href={`/login/agree?provider=${provider}`}
      onClick={handleClick}
      className={socialLoginButtonVariants({ provider })}
    >
      <Icon aria-hidden='true' />
      {label}
    </Link>
  );
};
