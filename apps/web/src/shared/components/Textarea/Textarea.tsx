'use client';

import { useId, useState, type ChangeEvent, type ReactNode, type Ref } from 'react';
import TextareaAutosize, { type TextareaAutosizeProps } from 'react-textarea-autosize';
import { cn } from '@/shared/lib';

interface TextareaProps extends TextareaAutosizeProps {
  label?: string;
  // 입력칸 안 아래에 보이는 글. maxLength 의 글자 수와 함께 쓰지 않는다.
  footer?: ReactNode;
  ref?: Ref<HTMLTextAreaElement>;
}

// Figma Components > Textarea. 높이는 react-textarea-autosize 가 내용에 맞춰 늘리고 줄인다.
export const Textarea = ({ label, footer, id, ref, maxLength, onChange, className, ...props }: TextareaProps) => {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const [length, setLength] = useState(0);

  // 처음부터 들어 있는 값도 글자 수에 반영한다.
  const handleRef = (node: HTMLTextAreaElement | null) => {
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
    if (node) setLength(node.value.length);
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setLength(event.currentTarget.value.length);
    onChange?.(event);
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <label htmlFor={textareaId} className='typo-caption-medium text-neutral-default'>
          {label}
        </label>
      )}
      <div className='flex min-h-32 flex-col justify-between rounded-lg border border-input-default bg-surface-card p-3 focus-within:border-[1.5px] focus-within:border-input-focus'>
        <TextareaAutosize
          id={textareaId}
          ref={handleRef}
          maxLength={maxLength}
          onChange={handleChange}
          className='grow resize-none break-keep bg-transparent typo-body-regular text-neutral-default outline-none placeholder:text-neutral-disabled'
          {...props}
        />
        {footer && <p className='pt-4 typo-small-regular text-neutral-subtle'>{footer}</p>}
        {!!maxLength && (
          <p className='text-right typo-small-regular text-neutral-disabled'>
            {length} / {maxLength}
          </p>
        )}
      </div>
    </div>
  );
};
