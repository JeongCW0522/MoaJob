'use client';

import { Download, Plus } from 'lucide-react';
import { DetailCard } from '@/features/job-detail/components/DetailCard';
import { StageCard } from '@/features/job-detail/components/stage/StageCard';
import { DEMO_QUESTIONS, DEMO_STAGES } from '@/features/landing/mocks/demo';
import { Button } from '@/shared/components/Button/Button';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { QuestionItem } from '@/shared/components/QuestionItem/QuestionItem';
import { SortableList } from '@/shared/components/SortableList/SortableList';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';

const FILTERS = [
  { label: '전체', count: 3 },
  { label: '회사/직무', count: 1 },
  { label: '인성', count: 1 },
  { label: '기술', count: 1 },
];

const handleNothing = () => {};

export const InterviewDemoContainer = () => {
  return (
    <div inert className='scroll-reveal rounded-[24px] bg-primary-100 p-3 lg:p-6'>
      <div className='flex flex-col gap-3.5 [zoom:0.907] lg:gap-5 lg:[zoom:0.7976]'>
        <StageCard stages={DEMO_STAGES} onChange={handleNothing} />
        <DetailCard
          title='면접 예상 질문'
          description='이 공고의 면접을 대비해 질문과 답변을 정리하세요.'
          action={
            <div className='flex gap-2 max-lg:basis-full max-lg:*:grow'>
              <Button variant='Outline' icon={<Download />}>
                질문 은행에서 가져오기
              </Button>
              <Button icon={<Plus />}>질문 추가</Button>
            </div>
          }
        >
          <div className='flex gap-2 overflow-hidden'>
            {FILTERS.map(({ label, count }, index) => (
              <FilterTab key={label} selected={index === 0} count={count}>
                {label}
              </FilterTab>
            ))}
          </div>
          <SortableList
            ids={DEMO_QUESTIONS.map(({ id }) => id)}
            onReorder={handleNothing}
            className='flex flex-col gap-3'
          >
            {DEMO_QUESTIONS.map(({ id, category, question, answer }) => (
              <QuestionItem
                key={id}
                id={id}
                question={question}
                answer={answer}
                category={QUESTION_CATEGORIES.find((item) => item.value === category)!}
                transfer={{ label: '질문 은행에 저장', onClick: handleNothing }}
                isExpanded={category !== 'company'}
                onToggle={handleNothing}
                onEdit={handleNothing}
                onDelete={handleNothing}
              />
            ))}
          </SortableList>
        </DetailCard>
      </div>
    </div>
  );
};
