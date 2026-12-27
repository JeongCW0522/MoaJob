// Figma Screens > 대시보드 보기 전환 > 카드 보기 로딩 (스켈레톤)
export const JobGridSkeleton = () => {
  return (
    <ul
      aria-label='공고 목록'
      aria-busy='true'
      className='grid grid-cols-2 gap-3 lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))] lg:gap-4'
    >
      {Array.from({ length: 6 }, (_, index) => (
        <li
          key={index}
          className='flex flex-col gap-3 rounded-[16px] border border-default bg-surface-card p-3 shadow-sm *:rounded-sm lg:h-46.5 lg:justify-between lg:p-5'
        >
          <span className='h-6 w-18 bg-neutral-200' />
          <div className='flex flex-col gap-3 *:rounded-sm *:bg-neutral-200 lg:gap-2'>
            <span className='h-3.5 w-10 lg:w-12' />
            <span className='h-9 w-30 lg:h-4.5 lg:w-55' />
          </div>
          <div className='flex gap-3 *:rounded-sm *:bg-neutral-200 max-lg:flex-col lg:items-center lg:justify-between'>
            <span className='h-6 w-26' />
            <span className='h-4.5 w-22 lg:h-5 lg:w-24' />
          </div>
        </li>
      ))}
    </ul>
  );
};
