import { useId, type ComponentProps, type ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/shared/lib';

// Figma Components > Input. Focus·Filled·Disabled 는 실제 상호작용 상태라 CSS 상태로 그린다.
const fieldVariants = cva(
  'flex h-11 items-center gap-2 overflow-hidden rounded-lg border bg-surface-card px-3 has-disabled:border-input-disabled has-disabled:bg-neutral-100 [&_svg]:size-[18px] [&_svg]:shrink-0',
  {
    variants: {
      error: {
        true: 'border-input-error',
        false:
          'border-input-default focus-within:border-[1.5px] focus-within:border-input-focus focus-within:shadow-focus-ring',
      },
    },
    defaultVariants: { error: false },
  },
);

const helperVariants = cva('typo-small-regular', {
  variants: {
    error: {
      true: 'text-danger-default',
      false: 'text-neutral-subtle peer-has-disabled:text-neutral-disabled',
    },
  },
  defaultVariants: { error: false },
});

interface InputProps extends ComponentProps<'input'> {
  label?: string;
  helper?: string;
  error?: string;
  icon?: ReactNode;
}

export const Input = ({ label, helper, error, icon, id, className, ...props }: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const message = error ?? helper;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <label htmlFor={inputId} className='typo-caption-medium text-neutral-default'>
          {label}
        </label>
      )}
      <div className={cn('peer', fieldVariants({ error: !!error }))}>
        {icon && <span className='flex text-neutral-disabled'>{icon}</span>}
        <input
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={message ? helperId : undefined}
          className='min-w-0 flex-1 truncate bg-transparent typo-caption-regular text-neutral-default outline-none placeholder:text-neutral-disabled disabled:text-neutral-disabled'
          {...props}
        />
        {error && <CircleAlert aria-hidden='true' className='text-danger-default' />}
      </div>
      {message && (
        <p id={helperId} className={helperVariants({ error: !!error })}>
          {message}
        </p>
      )}
    </div>
  );
};
