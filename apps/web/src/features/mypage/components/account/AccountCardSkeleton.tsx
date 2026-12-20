// 시안에 로딩 화면이 없어 AccountCard 와 같은 틀에 대시보드 스켈레톤과 같은 회색 막대를 채운다.
export const AccountCardSkeleton = () => {
  return (
    <section
      aria-label='계정 정보'
      aria-busy='true'
      className='flex h-31.5 items-center gap-4 rounded-[16px] bg-surface-card px-7 py-6 shadow-sm max-lg:px-4 max-lg:py-5'
    >
      <span className='size-14 shrink-0 rounded-full bg-neutral-200' />
      <div className='flex flex-col gap-2'>
        <span className='h-5 w-30 rounded-sm bg-neutral-200' />
        <span className='h-4 w-45 rounded-sm bg-neutral-200' />
        <span className='h-4 w-55 lg:w-70 rounded-sm bg-neutral-200' />
      </div>
    </section>
  );
};
