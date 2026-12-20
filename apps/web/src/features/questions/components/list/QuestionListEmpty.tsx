import { MascotSearchIcon } from '@/assets';
import { Button } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';

interface QuestionListEmptyProps {
  query: string;
  onAdd: () => void;
}

// Figma 면접 질문 > 빈 카테고리 · 검색 결과 없음
export const QuestionListEmpty = ({ query, onAdd }: QuestionListEmptyProps) => {
  return (
    <div className='flex justify-center py-15 max-lg:py-6'>
      {query ? (
        <EmptyState
          mascot={<MascotSearchIcon aria-hidden='true' width={144} height={120} />}
          title={`‘${query}’에 대한 검색 결과가 없어요`}
          description='다른 키워드로 검색하거나 철자를 확인해주세요'
        />
      ) : (
        <EmptyState
          title='아직 이 카테고리에 질문이 없어요'
          description={'자주 나오는 질문을 추가하거나\n공고에서 정리한 질문을 가져와보세요'}
          action={
            <Button size='m' onClick={onAdd}>
              질문 추가
            </Button>
          }
        />
      )}
    </div>
  );
};
