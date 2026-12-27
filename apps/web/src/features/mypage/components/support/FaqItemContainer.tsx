'use client';

import { useId, useLayoutEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib';

interface FaqItemContainerProps {
  question: string;
  answer: string;
}

// Figma 고객 지원 > FaqItem
export const FaqItemContainer = ({ question, answer }: FaqItemContainerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const answerId = useId();

  // Next.js 가 나간 페이지의 상태를 남겨 두므로, 다시 왔을 때 닫혀 있도록 숨겨질 때 닫는다.
  useLayoutEffect(() => () => setIsOpen(false), []);

  return (
    <div className='border-t border-default transition-colors hover:bg-action-ghost-hover has-focus-visible:bg-action-ghost-hover'>
      <h3>
        <button
          type='button'
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={() => setIsOpen(!isOpen)}
          className='flex w-full cursor-pointer items-center gap-3 px-4 py-4 text-left typo-body-medium text-neutral-default outline-none lg:px-7 lg:py-5'
        >
          <span className='flex-1 break-keep max-lg:text-balance'>{question}</span>
          <ChevronDown
            aria-hidden='true'
            className={cn(
              'size-5 shrink-0 text-neutral-subtle transition-transform duration-300 ease-out motion-reduce:transition-none',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </h3>
      {/* height: auto 는 부드럽게 늘어나지 않아 grid 행 높이를 0fr 에서 1fr 로 바꾼다. */}
      <div
        id={answerId}
        inert={!isOpen}
        className={cn(
          'grid transition-[grid-template-rows,margin,opacity] duration-300 ease-out motion-reduce:transition-none',
          isOpen ? '-mt-2 grid-rows-[1fr] opacity-100 lg:-mt-3' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className='overflow-hidden'>
          <p className='px-4 pb-4 typo-caption-regular break-keep text-neutral-subtle lg:px-7 lg:pb-5'>
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
};
