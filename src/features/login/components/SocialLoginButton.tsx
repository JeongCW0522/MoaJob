import { cva } from 'class-variance-authority';
import { GoogleIcon, KakaoIcon } from '@/assets';
import { getOAuthLoginUrl } from '@/features/login/api/getOAuthLoginUrl';
import type { SocialProvider } from '@/features/login/types/socialProvider';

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

  return (
    <a href={getOAuthLoginUrl(provider)} className={socialLoginButtonVariants({ provider })}>
      <Icon aria-hidden='true' />
      {label}
    </a>
  );
};
