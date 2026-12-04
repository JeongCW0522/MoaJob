import { useSortable } from '@dnd-kit/sortable';
import { ChevronDown, ChevronUp, GripVertical, Pencil, Upload } from 'lucide-react';
import { QuestionMenu } from '@/features/job-detail/components/questions/QuestionMenu';
import type { JobQuestion } from '@/features/job-detail/types/jobDetail';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import { cn } from '@/shared/lib';

interface QuestionItemProps {
  question: JobQuestion;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onSaveToBank: () => void;
  onDelete: () => void;
}

// Figma Components > QuestionItem. 손잡이를 잡았을 때만 끌 수 있어 답변 글자를 선택해도 끌리지 않는다.
export const QuestionItem = ({
  question,
  isExpanded,
  onToggle,
  onEdit,
  onSaveToBank,
  onDelete,
}: QuestionItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });
  const category = QUESTION_CATEGORIES.find((item) => item.value === question.category);
  const hasAnswer = !!question.answer.trim();

  return (
    <li
      ref={setNodeRef}
      // 목록 안에서 위아래로만 움직이도록 가로 이동은 버린다.
      style={{
        transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined,
        transition,
      }}
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-subtle bg-surface-card p-4',
        isDragging && 'relative z-10 opacity-40',
        'motion-reduce:transition-none!',
      )}
    >
      <div className='flex items-center gap-3'>
        <button
          type='button'
          ref={setActivatorNodeRef}
          aria-label='질문 순서 바꾸기'
          {...attributes}
          {...listeners}
          className='flex cursor-grab touch-none rounded-sm text-neutral-disabled outline-none focus-visible:shadow-focus-ring active:cursor-grabbing'
        >
          <GripVertical aria-hidden='true' className='size-5' />
        </button>
        <Badge color={category?.color}>{category?.label}</Badge>
        <button
          type='button'
          aria-expanded={isExpanded}
          onClick={onToggle}
          className='flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left outline-none focus-visible:underline'
        >
          <span className='min-w-0 flex-1 typo-body-medium text-neutral-default'>
            Q. {question.question}
          </span>
          {!hasAnswer && (
            <Badge size='s' color='Warning'>
              답변 필요
            </Badge>
          )}
          {isExpanded ? (
            <ChevronUp aria-hidden='true' className='size-5 shrink-0 text-neutral-subtle' />
          ) : (
            <ChevronDown aria-hidden='true' className='size-5 shrink-0 text-neutral-subtle' />
          )}
        </button>
        <QuestionMenu onEdit={onEdit} onSaveToBank={onSaveToBank} onDelete={onDelete} />
      </div>

      {isExpanded && hasAnswer && (
        <>
          <div className='flex flex-col gap-2 rounded-lg bg-neutral-100 p-4'>
            <p className='typo-caption-medium text-primary-default'>A.</p>
            <p className='typo-body-regular whitespace-pre-line text-neutral-700'>
              {question.answer}
            </p>
          </div>
          <div className='flex justify-end gap-2'>
            <Button variant='Ghost' size='s' icon={<Upload />} onClick={onSaveToBank}>
              질문 은행에 저장
            </Button>
            <Button variant='Ghost' size='s' icon={<Pencil />} onClick={onEdit}>
              수정
            </Button>
          </div>
        </>
      )}

      {isExpanded && !hasAnswer && (
        <div className='flex items-center gap-3 rounded-lg bg-neutral-100 p-4'>
          <p className='flex-1 typo-caption-regular text-neutral-subtle'>
            아직 답변이 없어요. 면접 전에 답변을 정리해보세요.
          </p>
          <Button variant='Secondary' size='s' icon={<Pencil />} onClick={onEdit}>
            답변 작성
          </Button>
        </div>
      )}
    </li>
  );
};
