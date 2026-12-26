import type { ReactNode } from 'react';

interface SectionTitleProps {
  children: ReactNode;
}

export const SectionTitle = ({ children }: SectionTitleProps) => {
  return (
    <h2 className='text-[26px] leading-[1.4] font-bold tracking-[-0.02em] text-neutral-default lg:text-[36px]'>
      {children}
    </h2>
  );
};
