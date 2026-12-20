import { Search } from 'lucide-react';
import { ActionMenu } from '@/shared/components/ActionMenu/ActionMenu';
import { Input } from '@/shared/components/Input/Input';

interface QuestionPanelHeadProps {
  title: string;
  countLabel: string;
  query: string;
  onQueryChange: (query: string) => void;
  // '전체' 는 이름을 바꾸거나 지울 수 없어 메뉴를 넘기지 않는다.
  onRename?: () => void;
  onDelete?: () => void;
}

// Figma 면접 질문 > QuestionPanel > Head
export const QuestionPanelHead = ({
  title,
  countLabel,
  query,
  onQueryChange,
  onRename,
  onDelete,
}: QuestionPanelHeadProps) => {
  return (
    <div className='flex items-center gap-3 max-lg:flex-wrap max-lg:gap-y-4'>
      <div className='flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap'>
        <h1 className='truncate typo-title-bold text-neutral-default'>{title}</h1>
        <p className='typo-body-regular text-neutral-subtle'>{countLabel}</p>
      </div>
      <Input
        aria-label='질문 검색'
        placeholder='질문 검색'
        icon={<Search />}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className='w-70 max-lg:order-last max-lg:w-full'
      />
      {onRename && onDelete && (
        <ActionMenu
          label='카테고리 더보기'
          variant='Outline'
          items={[
            { label: '카테고리 이름 변경', onSelect: onRename },
            { label: '카테고리 삭제', onSelect: onDelete, isDanger: true },
          ]}
        />
      )}
    </div>
  );
};
