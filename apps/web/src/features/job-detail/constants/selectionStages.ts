import type { Option } from '@/shared/types/option';
import type { SelectionStage, StageResult } from '@/features/job-detail/types/selectionStage';

export const SELECTION_STAGES: Option<SelectionStage>[] = [
  { value: 'document', label: '서류' },
  { value: 'assignment', label: '과제 · 코딩테스트' },
  { value: 'first', label: '1차 면접' },
  { value: 'second', label: '2차 면접' },
  { value: 'final', label: '최종 면접' },
];

export const STAGE_RESULT_OPTIONS: Option<StageResult>[] = [
  { value: 'Pending', label: '대기' },
  { value: 'Pass', label: '합격' },
  { value: 'Fail', label: '불합격' },
  { value: 'None', label: '해당 없음' },
];
