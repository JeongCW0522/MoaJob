import type { Option } from '@/shared/types/option';

const toOptions = (labels: string[]): Option[] => labels.map((label) => ({ label, value: label }));

export const JOB_SOURCE_OPTIONS = toOptions([
  '원티드',
  '사람인',
  '잡코리아',
  '링커리어',
  '인턴십',
  '자사 홈페이지',
  '기타',
]);

export const EMPLOYMENT_TYPE_OPTIONS = toOptions([
  '정규직',
  '계약직',
  '3개월 인턴',
  '6개월 인턴',
  '전환형 인턴',
  '기타',
]);

export const JOB_CLOSED_OPTIONS: Option<'open' | 'closed'>[] = [
  { value: 'open', label: '진행 중' },
  { value: 'closed', label: '마감' },
];
