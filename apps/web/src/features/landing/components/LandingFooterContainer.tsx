'use client';

import { useState } from 'react';
import { PolicyModal } from '@/shared/components/Modal/PolicyModal';
import { PRIVACY_POLICY, SERVICE_TERMS } from '@/shared/constants/policies';
import type { Policy } from '@/shared/types/policy';

export const LandingFooterContainer = () => {
  const [policy, setPolicy] = useState<Policy>();

  return (
    <footer className='border-t border-default px-5 py-6 lg:px-10 lg:py-8'>
      <div className='mx-auto flex max-w-280 flex-col-reverse gap-3 text-neutral-subtle lg:flex-row lg:items-center lg:justify-between'>
        <p className='typo-small-regular lg:text-caption'>© 2026 모아잡</p>
        <div className='flex gap-5 lg:gap-6'>
          {[SERVICE_TERMS, PRIVACY_POLICY].map((item) => (
            <button
              key={item.title}
              type='button'
              onClick={() => setPolicy(item)}
              className='typo-caption-regular transition hover:text-neutral-hover'
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>
      <PolicyModal policy={policy} onClose={() => setPolicy(undefined)} />
    </footer>
  );
};
