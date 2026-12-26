import type { ReactNode } from 'react';

interface SectionBodyProps {
  children: ReactNode;
}

export const SectionBody = ({ children }: SectionBodyProps) => {
  return (
    <p className='text-body leading-normal text-neutral-subtle lg:text-subtitle lg:leading-[1.4]'>
      {children}
    </p>
  );
};
