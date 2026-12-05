import type { BadgeColor } from '@/shared/components/Badge/Badge';
import type { QuestionCategory } from '@/shared/types/question';

export const QUESTION_CATEGORIES: { value: QuestionCategory; label: string; color: BadgeColor }[] =
  [
    { value: 'company', label: '회사 정보', color: 'Success' },
    { value: 'personality', label: '인성', color: 'Warning' },
    { value: 'tech', label: '기술', color: 'Primary' },
  ];
