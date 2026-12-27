import type { BadgeColor } from '@/shared/components/Badge/Badge';
import type { JobStatus } from '@/shared/types/job';

export const JOB_STATUS: Record<JobStatus, { label: string; color: BadgeColor }> = {
  planned: { label: '지원 예정', color: 'Neutral' },
  applied: { label: '지원 완료', color: 'Primary' },
  document: { label: '서류 합격', color: 'Primary' },
  first: { label: '1차 합격', color: 'Primary' },
  second: { label: '2차 합격', color: 'Primary' },
  assignment: { label: '과제 합격', color: 'Primary' },
  final: { label: '최종 합격', color: 'Success' },
  rejected: { label: '불합격', color: 'Danger' },
  closed: { label: '마감', color: 'Neutral' },
};
