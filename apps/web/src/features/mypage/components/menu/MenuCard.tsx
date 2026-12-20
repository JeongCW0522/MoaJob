import type { ReactNode } from 'react';

interface MenuCardProps {
  title: string;
  children: ReactNode;
}

// Figma 마이페이지 > ServiceCard, AccountActions
export const MenuCard = ({ title, children }: MenuCardProps) => {
  return (
    <section className='flex flex-col rounded-[16px] bg-surface-card py-2 shadow-sm'>
      <h2 className='px-4 pt-3 lg:px-7 pb-1 typo-caption-medium text-neutral-subtle'>{title}</h2>
      {children}
    </section>
  );
};
