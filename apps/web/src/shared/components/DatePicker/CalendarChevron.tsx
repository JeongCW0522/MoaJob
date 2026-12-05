import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ChevronProps } from 'react-day-picker';

// react-day-picker 기본 화살표 대신 lucide 아이콘을 쓴다.
export const CalendarChevron = ({ orientation, className }: ChevronProps) => {
  const Icon = orientation === 'left' ? ChevronLeft : ChevronRight;
  return <Icon aria-hidden='true' className={className} />;
};
