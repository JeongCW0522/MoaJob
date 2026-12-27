'use client';

import { useState } from 'react';
import { LogoFullIcon } from '@/assets';
import { PolicyModal } from '@/shared/components/Modal/PolicyModal';
import { PRIVACY_POLICY, SERVICE_TERMS } from '@/shared/constants/policies';
import { CONTACT_EMAIL } from '@/shared/constants/site';
import { cn } from '@/shared/lib';
import type { Policy } from '@/shared/types/policy';

export const LandingFooterContainer = () => {
  const [policy, setPolicy] = useState<Policy>();

  return (
    <footer className='border-t border-default px-5 py-8 lg:px-10 lg:py-10'>
      <div className='mx-auto flex max-w-280 flex-col gap-5 text-neutral-subtle lg:gap-8'>
        <div className='flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between'>
          <div className='flex flex-col items-start gap-4'>
            <LogoFullIcon role='img' aria-label='모아잡' className='h-6 w-auto' />
            <div className='flex flex-col gap-1 typo-caption-regular'>
              <p>
                채용 공고를 모아 마감일부터 전형 결과, <br className='lg:hidden' />
                면접 준비까지 관리하는 서비스
              </p>
              <p className='flex gap-2'>
                문의
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className='text-neutral-default transition hover:text-neutral-hover'
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
          <div className='flex gap-5 lg:gap-6'>
            {[SERVICE_TERMS, PRIVACY_POLICY].map((item) => (
              <button
                key={item.title}
                type='button'
                onClick={() => setPolicy(item)}
                className={cn(
                  'transition hover:text-neutral-hover',
                  item === PRIVACY_POLICY
                    ? 'typo-caption-medium text-neutral-default'
                    : 'typo-caption-regular',
                )}
              >
                {item.title}
              </button>
            ))}
          </div>
        </div>
        <p className='typo-small-regular lg:text-caption'>© 2026 모아잡. All rights reserved.</p>
      </div>
      <PolicyModal policy={policy} onClose={() => setPolicy(undefined)} />
    </footer>
  );
};
