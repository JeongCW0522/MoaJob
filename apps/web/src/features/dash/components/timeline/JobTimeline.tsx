import { useState } from 'react';
import Link from 'next/link';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import type { Job } from '@/shared/types/job';
import type { TimelineTone } from '@/features/dash/types/timeline';
import { getTimelineBars } from '@/features/dash/utils/getTimelineBars';
import { Button } from '@/shared/components/Button/Button';
import { cn } from '@/shared/lib';
import { getDday } from '@/shared/utils/date';

const DAYS = 21;
// 접었을 때 보여 줄 줄 수
const MAX_ROWS = 6;
const WEEKDAYS = '일월화수목금토';

// 시안이 막대에 원색 변수(Primary/200·800, Warning/200·700)를 직접 쓴다.
const TONE: Record<TimelineTone, { label: string; bar: string; swatch: string }> = {
  progress: {
    label: '진행 중',
    bar: 'bg-primary-200 text-primary-800',
    swatch: 'bg-primary-200',
  },
  soon: {
    label: '마감 임박',
    bar: 'bg-warning-200 text-warning-700',
    swatch: 'bg-warning-200',
  },
  done: {
    label: '마감',
    bar: 'border border-dashed border-default bg-surface-card text-neutral-subtle',
    swatch: 'border border-dashed border-default',
  },
};

const getWeekdayClassName = (day: number) =>
  cn(
    'typo-small-regular',
    day === 0 ? 'text-danger-default' : day === 6 ? 'text-status-info-text' : 'text-neutral-subtle',
  );

const getShiftedDate = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

// 오늘이 일곱 번째 칸에 오도록 기간을 잡는다.
const getInitialStart = (today: Date) => getShiftedDate(today, -6);

const getShortLabel = (date: Date) => `${date.getMonth() + 1}.${date.getDate()}`;

interface JobTimelineProps {
  jobs: Job[];
  // 날짜를 고정해 보여 주는 랜딩 예시에서만 넘긴다.
  today?: Date;
}

// Figma Screens > 02 대시보드 > "Dashboard – 타임라인 캘린더" WeekCalendar
export const JobTimeline = ({ jobs, today: fixedToday }: JobTimelineProps) => {
  const [today] = useState(() => fixedToday ?? new Date());
  const [windowStart, setWindowStart] = useState(() => getInitialStart(today));
  const [isExpanded, setIsExpanded] = useState(false);

  const dates = Array.from({ length: DAYS }, (_, index) => getShiftedDate(windowStart, index));
  const todayIndex = -getDday(windowStart, today);
  const bars = getTimelineBars(jobs, windowStart, DAYS, today);
  const visibleBars = isExpanded ? bars : bars.slice(0, MAX_ROWS);
  const hiddenCount = bars.length - MAX_ROWS;
  const middle = dates[Math.floor(DAYS / 2)];

  return (
    <section className='flex flex-col gap-4 rounded-[16px] bg-surface-card px-6 py-5 shadow-sm max-lg:gap-3 max-lg:p-4'>
      <div className='flex flex-wrap items-center gap-x-5 gap-y-2 max-lg:gap-x-2 max-lg:gap-y-3'>
        <div className='flex items-center gap-2 max-lg:min-w-0 max-lg:flex-1'>
          <Calendar aria-hidden='true' className='size-4 shrink-0 text-primary-default' />
          <h2 className='shrink-0 text-body leading-normal font-bold text-neutral-default'>
            {`${middle.getFullYear()}년 ${middle.getMonth() + 1}월`}
          </h2>
          <span className='truncate typo-small-regular text-neutral-subtle'>
            {`${getShortLabel(dates[0])} – ${getShortLabel(dates[DAYS - 1])}`}
          </span>
        </div>
        <ul className='flex items-center gap-3 max-lg:order-last max-lg:w-full'>
          {Object.values(TONE).map(({ label, swatch }) => (
            <li
              key={label}
              className='flex items-center gap-1 typo-small-regular text-neutral-subtle'
            >
              <span aria-hidden='true' className={cn('size-2.5 rounded-[3px]', swatch)} />
              {label}
            </li>
          ))}
        </ul>
        {hiddenCount > 0 && !isExpanded && (
          <p className='typo-small-regular text-neutral-subtle order-last w-full'>
            마감일이 가까운 항목을 먼저 보여드려요.
          </p>
        )}
        <div className='ml-auto flex items-center gap-1'>
          <Button variant='Outline' size='s' onClick={() => setWindowStart(getInitialStart(today))}>
            오늘
          </Button>
          <Button
            variant='Outline'
            size='s'
            aria-label='이전 주'
            icon={<ChevronLeft aria-hidden='true' />}
            onClick={() => setWindowStart((prev) => getShiftedDate(prev, -7))}
          />
          <Button
            variant='Outline'
            size='s'
            aria-label='다음 주'
            icon={<ChevronRight aria-hidden='true' />}
            onClick={() => setWindowStart((prev) => getShiftedDate(prev, 7))}
          />
        </div>
      </div>

      <div className='overflow-x-auto overflow-y-hidden rounded-xl border border-subtle'>
        <div className='grid grid-cols-21 border-b border-subtle max-lg:w-210'>
          {dates.map((date, index) => {
            const day = date.getDay();
            const isToday = index === todayIndex;

            return (
              <div
                key={date.getTime()}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-2',
                  (day === 0 || day === 6) && 'bg-surface-page',
                )}
              >
                <span className={getWeekdayClassName(day)}>{WEEKDAYS[day]}</span>
                <span
                  className={cn(
                    'flex size-6 items-center justify-center rounded-full text-small leading-normal font-bold text-neutral-default',
                    isToday && 'bg-action-primary-default text-on-primary-default',
                  )}
                >
                  {date.getDate()}
                </span>
              </div>
            );
          })}
        </div>

        <div className='relative grid auto-rows-9 grid-cols-21 py-2 max-lg:w-210'>
          <div aria-hidden='true' className='absolute inset-0 grid grid-cols-21'>
            {dates.map((date, index) => (
              <div
                key={date.getTime()}
                className={cn(
                  'flex justify-center',
                  (date.getDay() === 0 || date.getDay() === 6) && 'bg-surface-page',
                )}
              >
                {index === todayIndex && <span className='w-0.5 bg-action-primary-default' />}
              </div>
            ))}
          </div>

          {bars.length === 0 ? (
            <p className='relative col-span-full py-2 text-center typo-small-regular text-neutral-subtle max-lg:sticky max-lg:left-0 max-lg:w-[calc(100vw-66px)]'>
              이 기간에 지원할 공고가 없어요
            </p>
          ) : (
            visibleBars.map(({ job, startIndex, endIndex, tone }, row) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                style={{ gridColumn: `${startIndex + 1} / ${endIndex + 2}`, gridRow: row + 1 }}
                className={cn(
                  'relative mx-0.5 my-1 flex items-center rounded-md px-2 outline-none focus-visible:shadow-focus-ring',
                  TONE[tone].bar,
                )}
              >
                <span className='truncate typo-small-medium'>{`${job.company} · ${job.position}`}</span>
              </Link>
            ))
          )}
        </div>
      </div>

      {hiddenCount > 0 && (
        <Button
          variant='Ghost'
          size='s'
          aria-expanded={isExpanded}
          icon={isExpanded ? <ChevronUp aria-hidden='true' /> : <ChevronDown aria-hidden='true' />}
          className='self-center'
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? '접기' : `${hiddenCount}개 더 보기`}
        </Button>
      )}
    </section>
  );
};
