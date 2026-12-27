'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { cva } from 'class-variance-authority';
import type { Option } from '@/shared/types/option';
import type { SortOrder } from '@/shared/types/sortOrder';

// Figma Components > SegmentedOption. 선택 배경은 아래 indicator 가 그린다.
const segmentedOptionVariants = cva(
  'relative flex h-8 items-center justify-center rounded-lg px-[14px] transition',
  {
    variants: {
      selected: {
        // Figma 에 Caption/Bold 글자 스타일이 없어 typo 클래스 대신 크기·굵기·행간을 따로 쓴다.
        true: 'text-caption leading-[1.5] font-bold text-primary-default',
        false: 'typo-caption-medium text-neutral-subtle hover:bg-action-ghost-hover',
      },
    },
  },
);

const SORT_OPTIONS: Option<SortOrder>[] = [
  { label: '기본순', value: 'default' },
  { label: '마감 임박순', value: 'deadline' },
];

interface SortToggleProps {
  value: SortOrder;
  onChange: (value: SortOrder) => void;
}

// Figma Components > SortToggle. 선택이 바뀌면 배경이 옆으로 미끄러져 간다.
export const SortToggle = ({ value, onChange }: SortToggleProps) => {
  const buttonRefs = useRef(new Map<SortOrder, HTMLButtonElement>());
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  // 항목 너비가 글자마다 달라서 선택된 버튼의 위치·너비를 재서 배경을 옮긴다.
  useLayoutEffect(() => {
    const button = buttonRefs.current.get(value);
    if (button) setIndicator({ left: button.offsetLeft, width: button.offsetWidth });
  }, [value]);

  return (
    <div className='relative flex w-fit gap-1 rounded-xl border border-default bg-surface-card p-1'>
      <span
        aria-hidden='true'
        className='absolute top-1 h-8 rounded-lg bg-primary-100 transition-[left,width] duration-200 motion-reduce:transition-none'
        style={indicator}
      />
      {SORT_OPTIONS.map((option) => (
        <button
          key={option.value}
          ref={(node) => {
            if (node) buttonRefs.current.set(option.value, node);
          }}
          type='button'
          aria-pressed={option.value === value}
          className={segmentedOptionVariants({ selected: option.value === value })}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};
