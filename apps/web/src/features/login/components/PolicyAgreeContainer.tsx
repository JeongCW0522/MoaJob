'use client';

import { useState } from 'react';
import { LogoFullIcon } from '@/assets';
import { getOAuthLoginUrl } from '@/features/login/api/getOAuthLoginUrl';
import { PolicyAgreeRow } from '@/features/login/components/PolicyAgreeRow';
import type { SocialProvider } from '@/features/login/types/socialProvider';
import { Button } from '@/shared/components/Button/Button';
import { PolicyModal } from '@/shared/components/Modal/PolicyModal';
import { PRIVACY_POLICY, SERVICE_TERMS } from '@/shared/constants/policies';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';
import type { Policy } from '@/shared/types/policy';

interface PolicyAgreeContainerProps {
  provider: SocialProvider;
}

// Figma 시안에 없어 로그인 카드와 같은 모양으로 만들었다.
export const PolicyAgreeContainer = ({ provider }: PolicyAgreeContainerProps) => {
  const [isTermsAgreed, setIsTermsAgreed] = useState(false);
  const [isPrivacyAgreed, setIsPrivacyAgreed] = useState(false);
  const [policy, setPolicy] = useState<Policy>();
  const { updatePolicyAgreed } = useLocalStorage();

  const handleContinue = () => {
    updatePolicyAgreed();
    window.location.assign(getOAuthLoginUrl(provider));
  };

  return (
    <div className='flex min-h-dvh items-center justify-center bg-surface-card px-6 py-10 lg:bg-[linear-gradient(148deg,#fbfaff_0%,#f1ecff_39.286%,#e9eeff_71.429%)]'>
      <section className='flex w-full max-w-105 flex-col gap-7 bg-surface-card lg:rounded-[16px] lg:border lg:border-neutral-0 lg:px-10 lg:py-11 lg:shadow-lg'>
        <LogoFullIcon aria-label='모아잡' width={105} height={27} />
        <div className='flex flex-col gap-1.5'>
          <h1 className='typo-headline-bold text-neutral-default'>약관 동의</h1>
          <p className='typo-body-regular text-neutral-subtle'>
            모아잡을 이용하려면 약관 동의가 필요해요.
          </p>
        </div>
        <div className='flex flex-col gap-3'>
          <PolicyAgreeRow
            title={SERVICE_TERMS.title}
            checked={isTermsAgreed}
            onCheckedChange={setIsTermsAgreed}
            onView={() => setPolicy(SERVICE_TERMS)}
          />
          <PolicyAgreeRow
            title={PRIVACY_POLICY.title}
            checked={isPrivacyAgreed}
            onCheckedChange={setIsPrivacyAgreed}
            onView={() => setPolicy(PRIVACY_POLICY)}
          />
        </div>
        <Button
          size='l'
          className='w-full'
          disabled={!isTermsAgreed || !isPrivacyAgreed}
          onClick={handleContinue}
        >
          동의하고 계속하기
        </Button>
      </section>

      <PolicyModal policy={policy} onClose={() => setPolicy(undefined)} />
    </div>
  );
};
