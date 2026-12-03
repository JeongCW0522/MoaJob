import { cva } from 'class-variance-authority';
import type { Option } from '@/shared/types/option';

// Figma Components > SegmentedOption
const segmentedOptionVariants = cva('flex h-8 items-center justify-center rounded-lg px-[14px]', {
  variants: {
    selected: {
      // Figma 에 Caption/Bold 글자 스타일이 없어 typo 클래스 대신 크기·굵기·행간을 따로 쓴다.
      true: 'bg-primary-100 text-caption leading-[1.5] font-bold text-primary-default',
      false: 'typo-caption-regular text-neutral-subtle',
    },
  },
});

interface SortToggleProps<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

// Figma Components > SortToggle
export const SortToggle = <T extends string>({ options, value, onChange }: SortToggleProps<T>) => {
  return (
    <div className='flex w-fit gap-1 rounded-xl border border-default bg-surface-card p-1'>
      {options.map((option) => (
        <button
          key={option.value}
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
