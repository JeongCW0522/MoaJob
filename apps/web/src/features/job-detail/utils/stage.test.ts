import { describe, expect, it } from 'vitest';
import type { StageResults } from '@/features/job-detail/types/selectionStage';
import { getIsResultFinal, getStageSummary } from './stage';

const createStages = (stages: Partial<StageResults>): StageResults => ({
  document: 'Pending',
  assignment: 'None',
  first: 'None',
  second: 'None',
  final: 'None',
  ...stages,
});

describe('stage', () => {
  it('마지막으로 합격한 단계를 요약하고 결과는 아직 확정되지 않는다', () => {
    const stages = createStages({ document: 'Pass', first: 'Pending' });

    expect(getStageSummary(stages)).toEqual({ label: '서류 합격', color: 'Primary' });
    expect(getIsResultFinal(stages)).toBe(false);
  });

  it('떨어진 단계가 있으면 불합격으로 확정된다', () => {
    const stages = createStages({ document: 'Pass', first: 'Pass', second: 'Fail' });

    expect(getStageSummary(stages)).toEqual({ label: '2차 면접 불합격', color: 'Danger' });
    expect(getIsResultFinal(stages)).toBe(true);
  });

  it('최종 면접에 합격하면 최종 합격이다', () => {
    expect(getStageSummary(createStages({ final: 'Pass' }))).toEqual({
      label: '최종 합격',
      color: 'Success',
    });
  });

  it('합격한 단계가 없으면 진행 중이다', () => {
    expect(getStageSummary(createStages({}))).toEqual({ label: '진행 중', color: 'Primary' });
  });
});
