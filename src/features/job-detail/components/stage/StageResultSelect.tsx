import * as SelectPrimitive from '@radix-ui/react-select';
import { DropdownMenu } from '@/shared/components/DropdownMenu/DropdownMenu';
import { MenuItem } from '@/shared/components/DropdownMenu/MenuItem';
import { StageStep } from '@/shared/components/StageStep/StageStep';
import { STAGE_RESULT_OPTIONS } from '@/features/job-detail/constants/selectionStages';
import type { StageResult } from '@/features/job-detail/types/selectionStage';

interface StageResultSelectProps {
  stage: string;
  result: StageResult;
  onChange: (result: StageResult) => void;
}

// StageStep 을 누르면 대기·합격·불합격·해당 없음 메뉴가 열린다.
export const StageResultSelect = ({ stage, result, onChange }: StageResultSelectProps) => {
  return (
    <SelectPrimitive.Root value={result} onValueChange={(value) => onChange(value as StageResult)}>
      <SelectPrimitive.Trigger asChild>
        <StageStep
          stage={stage}
          result={result}
          aria-label={`${stage} 결과`}
          className='w-auto min-w-0 flex-1 outline-none transition-colors focus-visible:shadow-focus-ring'
        />
      </SelectPrimitive.Trigger>
      <DropdownMenu>
        {STAGE_RESULT_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </DropdownMenu>
    </SelectPrimitive.Root>
  );
};
