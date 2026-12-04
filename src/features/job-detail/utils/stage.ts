import type { BadgeColor } from '@/shared/components/Badge/Badge';
import { SELECTION_STAGES } from '@/features/job-detail/constants/selectionStages';
import type { StageResults } from '@/features/job-detail/types/selectionStage';

// 떨어진 단계가 있으면 불합격, 아니면 가장 마지막으로 합격한 단계를 보여 준다.
export const getStageSummary = (stages: StageResults): { label: string; color: BadgeColor } => {
  const failed = SELECTION_STAGES.find((stage) => stages[stage.value] === 'Fail');
  if (failed) return { label: `${failed.label} 불합격`, color: 'Danger' };
  if (stages.final === 'Pass') return { label: '최종 합격', color: 'Success' };
  const passed = SELECTION_STAGES.findLast((stage) => stages[stage.value] === 'Pass');
  return { label: passed ? `${passed.label} 합격` : '진행 중', color: 'Primary' };
};

// 최종 합격했거나 한 단계라도 떨어지면 결과가 확정된다.
export const getIsResultFinal = (stages: StageResults) =>
  stages.final === 'Pass' || Object.values(stages).includes('Fail');
