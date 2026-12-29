import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/shared/lib';
import { getPageNumbers } from './getPageNumbers';
import { PageButton } from './PageButton';

// Figma Components > Pagination
interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination = ({ page, totalPages, onPageChange, className }: PaginationProps) => {
  if (totalPages < 1) return null;

  return (
    <nav aria-label='페이지' className={cn('flex items-center gap-1', className)}>
      <PageButton
        aria-label='이전 페이지'
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft aria-hidden='true' />
      </PageButton>
      {getPageNumbers(page, totalPages).map((pageNumber) => (
        <PageButton
          key={pageNumber}
          active={pageNumber === page}
          onClick={() => onPageChange(pageNumber)}
        >
          {pageNumber}
        </PageButton>
      ))}
      <PageButton
        aria-label='다음 페이지'
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight aria-hidden='true' />
      </PageButton>
    </nav>
  );
};
