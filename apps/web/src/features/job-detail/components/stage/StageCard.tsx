import { Fragment } from 'react';
import { ChevronRight } from 'lucide-react';
import { DetailCard } from '@/features/job-detail/components/DetailCard';
import { StageResultSelect } from '@/features/job-detail/components/stage/StageResultSelect';
import { Badge } from '@/shared/components/Badge/Badge';
import { SELECTION_STAGES } from '@/features/job-detail/constants/selectionStages';
import type {
  SelectionStage,
  StageResult,
  StageResults,
} from '@/features/job-detail/types/selectionStage';
import { getStageSummary } from '@/features/job-detail/utils/stage';

interface StageCardProps {
  stages: StageResults;
  onChange: (stage: SelectionStage, result: StageResult) => void;
}

// Figma 공고 상세 > StageCard. 단계마다 결과를 따로 고른다.
export const StageCard = ({ stages, onChange }: StageCardProps) => {
  const summary = getStageSummary(stages);

  return (
    <DetailCard
      title='전형 결과'
      description='단계별로 결과를 선택하세요. 진행하지 않는 전형은 ‘해당 없음’으로 두면 돼요.'
      action={
        <Badge dot color={summary.color}>
          {summary.label}
        </Badge>
      }
    >
      <div className='flex items-center gap-2 max-lg:flex-col max-lg:items-stretch'>
        {SELECTION_STAGES.map((stage, index) => (
          <Fragment key={stage.value}>
            {index > 0 && (
              <ChevronRight
                aria-hidden='true'
                className='size-4 shrink-0 text-neutral-disabled max-lg:hidden'
              />
            )}
            <StageResultSelect
              stage={stage.label}
              result={stages[stage.value]}
              onChange={(result) => onChange(stage.value, result)}
            />
          </Fragment>
        ))}
      </div>
    </DetailCard>
  );
};
