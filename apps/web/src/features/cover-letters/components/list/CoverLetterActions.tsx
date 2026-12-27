import { Copy, Plus } from 'lucide-react';
import type { CoverLetter } from '@/features/cover-letters/types/coverLetters';
import { copyText, getAllAnswers } from '@/features/cover-letters/utils/text';
import { Button } from '@/shared/components/Button/Button';

interface CoverLetterActionsProps {
  coverLetters: CoverLetter[];
  canAdd: boolean;
  onAdd: () => void;
}

// 문항 박스 밖 위쪽에 둔다.
export const CoverLetterActions = ({ coverLetters, canAdd, onAdd }: CoverLetterActionsProps) => {
  const allAnswers = getAllAnswers(coverLetters);

  return (
    <>
      {coverLetters.length > 0 && (
        <Button
          variant='Outline'
          size='m'
          icon={<Copy />}
          disabled={!allAnswers}
          onClick={() => copyText(allAnswers, '전체 답변을 복사했어요')}
          className='bg-surface-card'
        >
          전체 복사
        </Button>
      )}
      <Button size='m' icon={<Plus />} disabled={!canAdd} onClick={onAdd}>
        문항 추가
      </Button>
    </>
  );
};
