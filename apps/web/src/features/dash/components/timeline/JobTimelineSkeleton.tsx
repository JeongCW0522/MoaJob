// 막대가 걸칠 칸(시작 칸 / 끝 칸, 1부터)
const BARS = ['1 / 11', '1 / 13', '3 / 17', '5 / 22', '9 / 22'];

// JobTimeline 과 같은 틀에 JobListSkeleton 과 같은 회색 막대를 채운다.
export const JobTimelineSkeleton = () => {
  return (
    <section
      aria-label='공고 타임라인'
      aria-busy='true'
      className='flex flex-col gap-4 rounded-[16px] bg-surface-card px-6 py-5 shadow-sm max-lg:p-4'
    >
      <div aria-hidden='true' className='flex h-7 items-center justify-between'>
        <span className='h-5 w-35 lg:w-60 rounded-sm bg-neutral-200' />
        <span className='h-5 w-24 rounded-sm bg-neutral-200' />
      </div>

      <div aria-hidden='true' className='overflow-hidden rounded-xl border border-subtle'>
        <div className='grid grid-cols-[repeat(21,minmax(0,1fr))] border-b border-subtle max-lg:w-210'>
          {Array.from({ length: 21 }, (_, index) => (
            <div key={index} className='flex flex-col items-center gap-1.5 py-2.5'>
              <span className='h-3 w-3 rounded-sm bg-neutral-200' />
              <span className='h-4 w-4 rounded-sm bg-neutral-200' />
            </div>
          ))}
        </div>
        <div className='grid auto-rows-[36px] grid-cols-[repeat(21,minmax(0,1fr))] py-2 max-lg:w-210'>
          {BARS.map((column, row) => (
            <span
              key={column + row}
              style={{ gridColumn: column, gridRow: row + 1 }}
              className='mx-0.5 my-1 rounded-md bg-neutral-200'
            />
          ))}
        </div>
      </div>
    </section>
  );
};
