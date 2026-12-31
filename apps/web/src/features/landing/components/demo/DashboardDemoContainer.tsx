'use client';

import { Plus, Search } from 'lucide-react';
import { LogoFullIcon } from '@/assets';
import { DashboardHero } from '@/features/dash/components/DashboardHero';
import { JobList } from '@/features/dash/components/list/JobList';
import { ViewToggle } from '@/features/dash/components/list/ViewToggle';
import { MobileAddButton } from '@/features/dash/components/MobileAddButton';
import { JobTimeline } from '@/features/dash/components/timeline/JobTimeline';
import { MobileTodoButton } from '@/features/dash/components/todo/MobileTodoButton';
import { TodoPanel } from '@/features/dash/components/todo/TodoPanel';
import {
  DEMO_JOBS,
  DEMO_TIMELINE_JOBS,
  DEMO_TODAY,
  DEMO_TODOS,
} from '@/features/landing/mocks/demo';
import { Button } from '@/shared/components/Button/Button';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { Input } from '@/shared/components/Input/Input';
import { NotificationBell } from '@/shared/components/NotificationBell/NotificationBell';
import { SortToggle } from '@/shared/components/Toggle/SortToggle';
import { NAVIGATION } from '@/shared/constants/navigation';
import { ProfileButton } from '@/shared/layouts/ProfileButton';
import { cn } from '@/shared/lib';

const FILTERS = [
  { label: '전체', count: 7 },
  { label: '합격', count: 1 },
  { label: '불합격', count: 1 },
  { label: '마감', count: 0 },
];

const handleNothing = () => {};

// 실제 대시보드 컴포넌트를 줄여서 보여 준다. inert 라 눌리지 않고, contain 이 fixed 버튼을 이 틀 안에 가둔다.
export const DashboardDemoContainer = () => {
  return (
    <div
      inert
      className='relative mx-auto h-203 w-93.75 overflow-hidden rounded-[36px] bg-surface-page shadow-lg contain-layout [zoom:0.8] lg:h-auto lg:w-full lg:rounded-[20px] lg:[zoom:0.7778]'
    >
      <div className='grid h-14 grid-cols-[1fr_auto] items-center border-b border-default bg-surface-card pr-2 pl-4 lg:h-16 lg:grid-cols-[1fr_auto_1fr] lg:px-10'>
        <LogoFullIcon className='max-lg:h-auto max-lg:w-24.5' />
        <ul className='flex gap-1 max-lg:hidden'>
          {NAVIGATION.map(({ label, icon: Icon }, index) => (
            <li
              key={label}
              className={cn(
                'flex h-10 items-center gap-2 rounded-xl pr-4 pl-3.5 text-caption leading-normal [&_svg]:size-5',
                index === 0
                  ? 'bg-primary-500 font-bold text-on-primary-default shadow-sm'
                  : 'text-neutral-subtle',
              )}
            >
              <Icon aria-hidden='true' />
              {label}
            </li>
          ))}
        </ul>
        <div className='flex items-center justify-end gap-1 lg:gap-3'>
          <NotificationBell count={3} />
          <div className='h-5 border-l border-default max-lg:hidden' />
          <ProfileButton name='김개발' />
        </div>
      </div>

      <div className='flex flex-col gap-4 p-4 lg:gap-6 lg:px-12 lg:pt-8 lg:pb-7'>
        <DashboardHero jobs={DEMO_JOBS} name='김개발' isLoading={false} />
        <JobTimeline jobs={DEMO_TIMELINE_JOBS} today={DEMO_TODAY} />
        <div className='flex items-start gap-5 max-lg:flex-col max-lg:items-stretch'>
          <div className='flex min-w-0 flex-1 flex-col gap-4 lg:gap-6'>
            <div className='flex items-center gap-4 max-lg:flex-col max-lg:items-stretch max-lg:gap-3 lg:flex-wrap'>
              <div className='flex flex-1 gap-2 max-lg:overflow-hidden'>
                {FILTERS.map(({ label, count }, index) => (
                  <FilterTab key={label} selected={index === 0} count={count}>
                    {label}
                  </FilterTab>
                ))}
              </div>
              <Input
                aria-label='공고 검색'
                placeholder='회사명, 포지션으로 검색'
                icon={<Search />}
                className='h-10 w-full lg:w-55'
              />
              <div className='flex shrink-0 justify-between lg:ml-auto lg:gap-4'>
                <SortToggle value='default' onChange={handleNothing} />
                <ViewToggle value='list' onChange={handleNothing} />
              </div>
            </div>
            <JobList
              jobs={DEMO_JOBS}
              isSortable
              onReorder={handleNothing}
              onDelete={handleNothing}
            />
          </div>
          <div className='flex w-68 shrink-0 flex-col gap-6.5 max-lg:hidden'>
            <Button icon={<Plus />} className='h-10 w-full'>
              공고 추가
            </Button>
            <TodoPanel todos={DEMO_TODOS} />
          </div>
        </div>
      </div>

      <MobileTodoButton todos={DEMO_TODOS} />
      <MobileAddButton onClick={handleNothing} />
      <ul className='absolute inset-x-0 bottom-0 z-10 flex h-16 border-t border-default bg-surface-card px-4 lg:hidden'>
        {NAVIGATION.map(({ label, icon: Icon }, index) => (
          <li
            key={label}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-1 [&_svg]:size-5',
              index === 0
                ? 'typo-small-medium text-primary-default'
                : 'typo-small-regular text-neutral-subtle',
            )}
          >
            <Icon aria-hidden='true' />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
};
