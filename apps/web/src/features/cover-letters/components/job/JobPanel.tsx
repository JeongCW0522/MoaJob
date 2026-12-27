'use client';

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { JobItem } from '@/features/cover-letters/components/job/JobItem';
import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { Button } from '@/shared/components/Button/Button';
import { Input } from '@/shared/components/Input/Input';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';

interface JobPanelProps {
  jobs: CoverLetterJob[];
  activeId: number;
  onSelect: (jobId: number) => void;
  onAdd: () => void;
}

// Figma 자기소개서 > JobPanel. 모바일에서는 Select 가 대신한다.
export const JobPanel = ({ jobs, activeId, onSelect, onAdd }: JobPanelProps) => {
  const [query, setQuery] = useState('');
  const searchQuery = useDebouncedValue(query).trim();
  const keyword = searchQuery.toLowerCase();
  const visibleJobs = jobs.filter(({ company, position }) =>
    `${company} ${position}`.toLowerCase().includes(keyword),
  );

  return (
    <nav
      aria-label='공고'
      // 공고가 많아도 고른 자기소개서가 화면 밖으로 밀리지 않게 목록만 스크롤한다.
      className='sticky top-24 flex max-h-[calc(100dvh-128px)] w-70 shrink-0 flex-col gap-2 rounded-[16px] bg-surface-card px-3 pt-4 pb-3 shadow-sm max-lg:hidden'
    >
      <div className='flex items-start pb-2 pl-2'>
        <p className='flex-1 typo-caption-medium text-neutral-subtle'>공고</p>
        <Button variant='Ghost' size='s' icon={<Plus />} aria-label='공고 추가' onClick={onAdd} />
      </div>
      <Input
        aria-label='공고 검색'
        placeholder='기업, 포지션 검색'
        icon={<Search />}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {visibleJobs.length > 0 ? (
        // 공고 10개 높이(63px × 10 + 간격 8px × 9)까지만 보여 주고 넘치면 스크롤한다.
        // 스크롤바는 패널 여백 쪽으로 6px 밀어 공고와 간격을 둔다.
        <ul className='thin-scrollbar -mr-1.5 flex max-h-[702px] min-h-0 flex-col gap-2 overflow-y-auto pr-1.5'>
          {visibleJobs.map((job) => (
            <li key={job.jobId}>
              <JobItem
                job={job}
                isActive={job.jobId === activeId}
                onClick={() => onSelect(job.jobId)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div role='status' className='flex flex-col gap-1 py-8 text-center'>
          <p className='typo-caption-medium wrap-anywhere text-neutral-default'>
            ‘{searchQuery}’에 대한 검색 결과가 없어요
          </p>
          <p className='typo-small-regular text-neutral-subtle'>다른 키워드로 검색해보세요</p>
        </div>
      )}
    </nav>
  );
};
