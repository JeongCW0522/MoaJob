import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDown, CircleCheck, CircleX, Clock } from 'lucide-react';
import { cn } from '@/shared/lib';

// Figma Components > StageStep
const stageStepVariants = cva(
  'flex w-[132px] flex-col items-start gap-2 rounded-xl border p-3 text-left',
  {
    variants: {
      result: {
        Pending: 'border-subtle bg-surface-card text-neutral-default',
        Pass: 'border-status-success-text bg-surface-card text-neutral-default',
        Fail: 'border-status-danger-text bg-surface-card text-neutral-default',
        None: 'border-dashed border-subtle bg-neutral-100 text-neutral-disabled',
      },
    },
    defaultVariants: {
      result: 'Pending',
    },
  },
);

const resultVariants = cva('flex items-center gap-1 typo-small-medium [&_svg]:size-3.5', {
  variants: {
    result: {
      Pending: 'text-status-neutral-text',
      Pass: 'text-status-success-text',
      Fail: 'text-status-danger-text',
      None: 'text-neutral-disabled',
    },
  },
  defaultVariants: {
    result: 'Pending',
  },
});

const RESULTS = {
  Pending: { label: '대기', Icon: Clock },
  Pass: { label: '합격', Icon: CircleCheck },
  Fail: { label: '불합격', Icon: CircleX },
  None: { label: '해당 없음', Icon: null },
} as const;

interface StageStepProps extends ComponentProps<'button'>, VariantProps<typeof stageStepVariants> {
  stage: string;
}

export const StageStep = ({
  stage,
  result,
  className,
  type = 'button',
  ...props
}: StageStepProps) => {
  const { label, Icon } = RESULTS[result ?? 'Pending'];
  const stageStepClassName = cn(stageStepVariants({ result }), className);

  return (
    <button type={type} className={stageStepClassName} {...props}>
      <span className='typo-caption-medium'>{stage}</span>
      <span className={resultVariants({ result })}>
        {Icon && <Icon aria-hidden='true' />}
        {label}
        <ChevronDown aria-hidden='true' className='text-neutral-disabled' />
      </span>
    </button>
  );
};
