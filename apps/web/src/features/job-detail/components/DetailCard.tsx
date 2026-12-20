import type { ReactNode } from 'react';

interface DetailCardProps {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}

// Figma 공고 상세의 InfoCard·StageCard·QuestionsCard·RetroCard 공통 틀
export const DetailCard = ({ title, description, action, children }: DetailCardProps) => {
  return (
    <section className='flex flex-col gap-5 rounded-[16px] bg-surface-card px-7 pt-6 pb-7 shadow-sm max-lg:gap-4 max-lg:px-4 max-lg:py-5'>
      <div className='flex items-center gap-2 max-lg:flex-wrap max-lg:items-start max-lg:gap-y-3'>
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
          <h2 className='typo-subtitle-medium text-neutral-default'>{title}</h2>
          <p className='typo-caption-regular text-neutral-subtle'>{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};
