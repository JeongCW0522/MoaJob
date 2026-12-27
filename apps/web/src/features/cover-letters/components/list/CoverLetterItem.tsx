'use client';

import { useSortable } from '@dnd-kit/sortable';
import { ChevronDown, ChevronUp, Copy, GripVertical, Pencil } from 'lucide-react';
import type { CoverLetter } from '@/features/cover-letters/types/coverLetters';
import { copyText, getCharacterCount } from '@/features/cover-letters/utils/text';
import { ActionMenu } from '@/shared/components/ActionMenu/ActionMenu';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';

interface CoverLetterItemProps {
  coverLetter: CoverLetter;
  number: number;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

// Figma Components > CoverLetterItem, MobileCoverLetterItem
export const CoverLetterItem = ({
  coverLetter: { id, question, answer },
  number,
  isExpanded,
  onToggle,
  onEdit,
  onDelete,
}: CoverLetterItemProps) => {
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
  const characterCount = getCharacterCount(answer);
  const Chevron = isExpanded ? ChevronUp : ChevronDown;

  const handleCopy = () => copyText(answer, `${number}번 답변을 복사했어요`);

  return (
    <li
      ref={setNodeRef}
      // 목록 안에서 위아래로만 움직이도록 가로 이동은 버린다.
      style={{
        transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined,
        transition,
      }}
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-subtle bg-surface-card p-4 max-lg:gap-2 max-lg:px-3 max-lg:pt-2 max-lg:pb-3',
        isDragging && 'relative z-10 opacity-40',
        'motion-reduce:transition-none!',
      )}
    >
      {/* 질문 버튼의 after 가 줄 전체를 덮어 빈 곳을 눌러도 열린다. 다른 버튼은 relative 로 그 위에 둔다. */}
      <div className='relative flex items-center gap-3 max-lg:flex-wrap max-lg:gap-2'>
        <button
          type='button'
          ref={setActivatorNodeRef}
          aria-label='문항 순서 바꾸기'
          {...attributes}
          {...listeners}
          className='relative z-1 flex cursor-grab touch-none rounded-sm text-neutral-disabled outline-none focus-visible:shadow-focus-ring active:cursor-grabbing'
        >
          <GripVertical aria-hidden='true' className='size-5' />
        </button>
        <Badge color='Primary'>{number}</Badge>
        <button
          type='button'
          aria-expanded={isExpanded}
          onClick={onToggle}
          className='min-w-0 flex-1 cursor-pointer text-left typo-body-medium wrap-anywhere text-neutral-default outline-none after:absolute after:inset-0 focus-visible:underline max-lg:order-last max-lg:basis-full'
        >
          {question}
        </button>
        <div className='flex shrink-0 items-center gap-3 max-lg:ml-auto max-lg:gap-2'>
          {hasAnswer && !isExpanded && (
            <>
              <p className='typo-small-regular text-neutral-subtle max-lg:hidden'>
                {characterCount}
              </p>
              <Button
                variant='Ghost'
                size='m'
                icon={<Copy />}
                aria-label={`${number}번 답변 복사`}
                onClick={handleCopy}
                className='relative z-1'
              />
            </>
          )}
          {!hasAnswer && (
            <Badge size='s' color='Warning'>
              답변 필요
            </Badge>
          )}
          <Chevron aria-hidden='true' className='size-5 text-neutral-subtle' />
          <div className='relative z-1 flex'>
            <ActionMenu
              label='문항 더보기'
              items={[
                { label: '수정', onSelect: onEdit },
                { label: '삭제', onSelect: onDelete, isDanger: true },
              ]}
            />
          </div>
        </div>
      </div>

      {isExpanded && hasAnswer && (
        <>
          <p className='rounded-lg bg-neutral-100 p-4 typo-body-regular whitespace-pre-wrap wrap-anywhere text-neutral-700 max-lg:p-3'>
            {answer}
          </p>
          <div className='flex items-center gap-2 max-lg:flex-col max-lg:items-stretch'>
            <p className='flex-1 typo-small-regular text-neutral-subtle'>{characterCount}</p>
            <div className='flex justify-end gap-2'>
              <Button variant='Ghost' size='s' icon={<Pencil />} onClick={onEdit}>
                수정
              </Button>
              <Button variant='Secondary' size='s' icon={<Copy />} onClick={handleCopy}>
                답변 복사
              </Button>
            </div>
          </div>
        </>
      )}

      {isExpanded && !hasAnswer && (
        <div className='flex items-center gap-2 rounded-lg bg-neutral-100 p-4 max-lg:flex-col max-lg:items-start max-lg:gap-3 max-lg:p-3'>
          <p className='flex-1 typo-caption-regular text-neutral-subtle'>
            아직 답변이 없어요. 지원 전에 답변을 작성해보세요.
          </p>
          <Button variant='Secondary' size='s' icon={<Pencil />} onClick={onEdit}>
            답변 작성
          </Button>
        </div>
      )}
    </li>
  );
};
