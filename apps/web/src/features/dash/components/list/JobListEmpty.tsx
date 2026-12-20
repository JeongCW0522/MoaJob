import { MascotSearchIcon } from '@/assets';
import type { JobFilter } from '@/shared/types/job';
import { Button } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';

const RESULT_DESCRIPTION = '공고 상세에서 전형 결과를 업데이트하면\n여기에서 모아볼 수 있어요';

// 시안에는 합격 문구만 있어 나머지는 같은 형식으로 썼다.
const NO_RESULT: Record<JobFilter | 'search', { title: string; description: string }> = {
  all: { title: '검색 결과가 없어요', description: '다른 회사명이나 포지션으로 검색해보세요' },
  search: { title: '검색 결과가 없어요', description: '다른 회사명이나 포지션으로 검색해보세요' },
  passed: { title: '아직 합격한 공고가 없어요', description: RESULT_DESCRIPTION },
  rejected: { title: '불합격한 공고가 없어요', description: RESULT_DESCRIPTION },
  closed: {
    title: '마감된 공고가 없어요',
    description: '마감일이 지난 공고를 여기에서 모아볼 수 있어요',
  },
};

interface JobListEmptyProps {
  // 공고가 하나도 없으면 true, 필터·검색 결과만 없으면 false
  isEmpty: boolean;
  filter: JobFilter;
  hasQuery: boolean;
  onAdd: () => void;
}

// Figma Screens > 대시보드 > 빈 상태(35-2450) · 필터 결과 없음(35-2544)
export const JobListEmpty = ({ isEmpty, filter, hasQuery, onAdd }: JobListEmptyProps) => {
  const noResult = NO_RESULT[hasQuery ? 'search' : filter];

  return (
    <section className='flex h-173 items-center justify-center rounded-[16px] bg-surface-card shadow-sm max-lg:h-auto max-lg:px-4 max-lg:py-8'>
      {isEmpty ? (
        <EmptyState
          title='아직 추가된 공고가 없어요'
          description={
            '관심 있는 채용 공고 링크를 추가하고\n마감일과 면접 준비를 한 곳에서 관리해보세요'
          }
          action={
            <Button size='m' onClick={onAdd}>
              공고 추가하기
            </Button>
          }
        />
      ) : (
        <EmptyState
          mascot={<MascotSearchIcon aria-hidden='true' width={144} height={120} />}
          title={noResult.title}
          description={noResult.description}
        />
      )}
    </section>
  );
};
