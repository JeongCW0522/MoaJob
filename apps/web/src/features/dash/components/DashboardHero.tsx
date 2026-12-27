import { DashboardHeroDeco } from '@/assets';
import type { Job } from '@/shared/types/job';

interface DashboardHeroProps {
  jobs: Job[];
  name?: string;
  isLoading: boolean;
}

// Figma Screens > 02 대시보드 상단 배너
export const DashboardHero = ({ jobs, name, isLoading }: DashboardHeroProps) => {
  const dueThisWeek = jobs.flatMap(({ dday }) =>
    dday !== null && dday >= 0 && dday <= 7 ? [dday] : [],
  );

  // 이름을 못 받아도 공고는 볼 수 있으니 호칭만 뺀다.
  const greeting = name ? `${name}님, ` : '';

  const getHero = () => {
    if (isLoading) {
      return {
        title: '공고를 불러오는 중이에요',
        description: '잠시만 기다려주세요. 마감일과 진행 상태를 정리하고 있어요.',
      };
    }
    if (jobs.length === 0) {
      return {
        chip: '시작하기',
        title: `${greeting}첫 공고를 추가해보세요`,
        description: '채용 공고 링크만 붙여넣으면 출처와 마감일을 자동으로 채워드려요.',
      };
    }
    const chip = `이번 주 마감 ${dueThisWeek.length}건`;
    const getTitle = (text: string) => (
      <>
        <span className='max-lg:block'>{greeting}</span>
        {text}
      </>
    );
    if (dueThisWeek.length === 0) {
      return {
        chip,
        title: getTitle('이번 주에 마감되는 공고가 없어요'),
        description: '새 공고를 추가하거나 면접을 준비해 보세요.',
      };
    }
    const nearestDday = Math.min(...dueThisWeek);
    if (nearestDday === 0) {
      return {
        chip,
        title: getTitle('오늘 마감되는 공고가 있어요'),
        description: '잊지 말고 확인해 보세요.',
      };
    }
    return {
      chip,
      title: getTitle('마감이 다가오는 공고가 있어요'),
      description: `가장 빠른 마감은 ${nearestDday}일 뒤예요.`,
    };
  };
  const hero = getHero();

  return (
    <section className='relative flex items-center overflow-hidden rounded-[16px] bg-linear-to-r from-primary-100 to-primary-200 px-5 py-4.5 lg:h-30 lg:px-7'>
      {/* 모바일에서는 그림 대신 원 하나만 둔다. */}
      <span
        aria-hidden='true'
        className='absolute -top-22.5 -right-15 size-55 rounded-full bg-[#c4a8fd]/35 lg:hidden'
      />
      <div className='relative flex flex-col items-start gap-1.5'>
        {hero.chip && (
          <span className='rounded-full bg-surface-card px-2.5 py-0.5 text-small leading-normal font-bold text-primary-default'>
            {hero.chip}
          </span>
        )}
        <h1 className='typo-title-bold text-neutral-default'>{hero.title}</h1>
        <p className='typo-caption-regular text-neutral-subtle'>{hero.description}</p>
      </div>
      <DashboardHeroDeco
        aria-hidden='true'
        className='absolute -top-17.5 -right-2.5 max-lg:hidden'
      />
    </section>
  );
};
