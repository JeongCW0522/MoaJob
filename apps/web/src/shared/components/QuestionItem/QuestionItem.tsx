'use client';

import { useSortable } from '@dnd-kit/sortable';
import { ChevronDown, ChevronUp, GripVertical, Pencil, Upload } from 'lucide-react';
import { ActionMenu } from '@/shared/components/ActionMenu/ActionMenu';
import { Badge, type BadgeColor } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';

interface QuestionItemProps {
  id: number;
  question: string;
  answer: string;
  category: { label: string; color: BadgeColor };
  // 공고 상세의 '질문 은행에 저장', 면접 질문의 '공고로 보내기'
  transfer: { label: string; onClick: () => void };
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

// Figma Components > QuestionItem. 손잡이를 잡았을 때만 끌 수 있어 답변 글자를 선택해도 끌리지 않는다.
export const QuestionItem = ({
  id,
  question,
  answer,
  category,
  transfer,
  isExpanded,
  onToggle,
  onEdit,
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
  } = useSortable({ id });
  const hasAnswer = !!answer.trim();

  return (
    <li
      ref={setNodeRef}
      data-dragging={isDragging || undefined}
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
        <Badge color={category.color}>{category.label}</Badge>
        <button
          type='button'
          aria-expanded={isExpanded}
          onClick={onToggle}
          className='flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left outline-none focus-visible:underline'
        >
          <span className='min-w-0 flex-1 typo-body-medium text-neutral-default'>
            Q. {question}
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
        <ActionMenu
          label='질문 더보기'
          items={[
            { label: '수정', onSelect: onEdit },
            { label: transfer.label, onSelect: transfer.onClick },
            { label: '삭제', onSelect: onDelete, isDanger: true },
          ]}
        />
      </div>

      {isExpanded && hasAnswer && (
        <>
          <div className='flex flex-col gap-2 rounded-lg bg-neutral-100 p-4'>
            <p className='typo-caption-medium text-primary-default'>A.</p>
            <p className='typo-body-regular whitespace-pre-line text-neutral-700'>{answer}</p>
          </div>
          <div className='flex justify-end gap-2'>
            <Button variant='Ghost' size='s' icon={<Upload />} onClick={transfer.onClick}>
              {transfer.label}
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
