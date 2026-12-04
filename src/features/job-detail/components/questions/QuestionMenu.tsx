import * as Popover from '@radix-ui/react-popover';
import { Ellipsis } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';

const menuItemClassName =
  'flex h-10 items-center rounded-lg px-3 text-left typo-caption-regular outline-none transition-colors hover:bg-action-ghost-hover focus-visible:bg-action-ghost-hover';

interface QuestionMenuProps {
  onEdit: () => void;
  onSaveToBank: () => void;
  onDelete: () => void;
}

// Figma 공고 상세 > 질문 더보기 메뉴(DropdownMenu 모양)
export const QuestionMenu = ({ onEdit, onSaveToBank, onDelete }: QuestionMenuProps) => {
  const items = [
    { label: '수정', onSelect: onEdit, className: 'text-neutral-default' },
    { label: '질문 은행에 저장', onSelect: onSaveToBank, className: 'text-neutral-default' },
    { label: '삭제', onSelect: onDelete, className: 'text-danger-default' },
  ];

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant='Ghost' size='m' icon={<Ellipsis />} aria-label='질문 더보기' />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align='end'
          sideOffset={4}
          className='z-50 flex w-59 flex-col gap-1 rounded-xl border border-subtle bg-surface-card p-2 shadow-lg'
        >
          {items.map((item) => (
            <Popover.Close key={item.label} asChild>
              <button
                type='button'
                onClick={item.onSelect}
                className={cn(menuItemClassName, item.className)}
              >
                {item.label}
              </button>
            </Popover.Close>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};
