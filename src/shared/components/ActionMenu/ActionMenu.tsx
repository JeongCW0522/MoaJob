'use client';

import * as Popover from '@radix-ui/react-popover';
import { Ellipsis } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';

type ActionMenuItem = {
  label: string;
  onSelect: () => void;
  isDanger?: boolean;
};

interface ActionMenuProps {
  // 더보기 버튼의 이름
  label: string;
  variant?: 'Ghost' | 'Outline';
  items: ActionMenuItem[];
}

// 더보기(⋯) 버튼을 누르면 열리는 메뉴. 모양은 Figma Components > DropdownMenu 와 같다.
export const ActionMenu = ({ label, variant = 'Ghost', items }: ActionMenuProps) => {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant={variant} size='m' icon={<Ellipsis />} aria-label={label} />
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
                className={cn(
                  'flex h-10 items-center rounded-lg px-3 text-left typo-caption-regular outline-none transition-colors hover:bg-action-ghost-hover focus-visible:bg-action-ghost-hover',
                  item.isDanger ? 'text-danger-default' : 'text-neutral-default',
                )}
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
