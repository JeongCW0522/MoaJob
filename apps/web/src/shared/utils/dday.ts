import type { BadgeColor } from '@/shared/components/Badge/Badge';

// Figma Badge 설명: D-3 이내 Danger, D-7 이내 Warning, 그 밖은 Neutral. null 은 상시 채용이다.
export const getDdayBadge = (dday: number | null): { label: string; color: BadgeColor } => {
  if (dday === null) return { label: '상시 채용', color: 'Primary' };
  if (dday < 0) return { label: '마감', color: 'Neutral' };
  if (dday <= 3) return { label: `D-${dday}`, color: 'Danger' };
  if (dday <= 7) return { label: `D-${dday}`, color: 'Warning' };
  return { label: `D-${dday}`, color: 'Neutral' };
};
