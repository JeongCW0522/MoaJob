import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DashboardHero } from '@/features/dash/components/DashboardHero';
import type { Job } from '@/shared/types/job';

// Vitest 는 svgr 를 거치지 않아 SVG 를 컴포넌트로 못 그린다.
vi.mock('@/assets', () => ({ DashboardHeroDeco: () => null }));

const createJobs = (ddays: (number | null)[]) => ddays.map((dday) => ({ dday }) as Job);

describe('DashboardHero', () => {
  it.each([
    [
      [7, 4, null, -1, 8],
      '이번 주 마감 2건',
      '마감이 다가오는 공고가 있어요',
      '가장 빠른 마감은 4일 뒤예요.',
    ],
    [[3, 0], '이번 주 마감 2건', '오늘 마감되는 공고가 있어요', '잊지 말고 확인해 보세요.'],
    [
      [null, -1, 8],
      '이번 주 마감 0건',
      '이번 주에 마감되는 공고가 없어요',
      '새 공고를 추가하거나 면접을 준비해 보세요.',
    ],
  ])('D-day 가 %j 이면 "%s" 배너를 보여 준다', (ddays, chip, title, description) => {
    render(<DashboardHero jobs={createJobs(ddays)} name='홍길동' isLoading={false} />);

    expect(screen.getByText(chip)).toBeInTheDocument();
    expect(screen.getByRole('heading')).toHaveTextContent(`홍길동님, ${title}`);
    expect(screen.getByText(description)).toBeInTheDocument();
  });
});
