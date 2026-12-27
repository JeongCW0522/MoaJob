import type { ComponentProps } from 'react';
import { GripVertical } from 'lucide-react';

// 공고 전체를 덮는 상세 링크 위에 올려 손잡이를 누를 때는 상세로 가지 않게 한다.
export const JobDragHandle = (props: ComponentProps<'button'>) => {
  return (
    <button
      type='button'
      aria-label='공고 순서 바꾸기'
      {...props}
      className='relative z-1 flex shrink-0 cursor-grab touch-none rounded-sm text-neutral-disabled outline-none focus-visible:shadow-focus-ring active:cursor-grabbing max-lg:-ml-1'
    >
      <GripVertical aria-hidden='true' className='size-5' />
    </button>
  );
};
