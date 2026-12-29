'use client';

import { useState } from 'react';
import { Search, Settings } from 'lucide-react';
import { JobItem } from '@/features/cover-letters/components/job/JobItem';
import type { CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { Button } from '@/shared/components/Button/Button';
import { Input } from '@/shared/components/Input/Input';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';

interface JobPanelProps {
  jobs: CoverLetterJob[];
  activeId: number;
  onSelect: (jobId: number) => void;
  onManage: () => void;
}

// Figma 자기소개서 > JobPanel. 모바일에서는 Select 가 대신한다.
export const JobPanel = ({ jobs, activeId, onSelect, onManage }: JobPanelProps) => {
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
      // 위 여백은 오른쪽 버튼 줄(36px + 간격 24px)만큼 비워 두 박스의 윗선을 맞춘다.
      className='sticky top-24 mt-15 flex max-h-[calc(100dvh-188px)] w-70 shrink-0 flex-col gap-2 rounded-[16px] bg-surface-card px-3 pt-4 pb-3 shadow-sm max-lg:hidden'
    >
      <div className='flex items-start pb-2 pl-2'>
        <p className='flex-1 typo-caption-medium text-neutral-subtle'>공고</p>
        <Button
          variant='Ghost'
          size='s'
          icon={<Settings />}
          aria-label='공고 선택'
          onClick={onManage}
        />
      </div>
      <Input
        aria-label='공고 검색'
        placeholder='기업, 포지션 검색'
        icon={<Search />}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {visibleJobs.length > 0 ? (
        // 스크롤바 대신 7번째 공고를 포지션 글자 중간에서 잘라(63px × 6 + 간격 8px × 6 + 42px) 더 있다는 것을 알린다.
        <ul className='hide-scrollbar flex max-h-117 min-h-0 flex-col gap-2 overflow-y-auto'>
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
