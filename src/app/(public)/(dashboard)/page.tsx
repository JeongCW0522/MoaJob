const DashboardPage = () => {
  return (
    <div className='mx-auto w-full max-w-6xl space-y-8 px-5 py-8 sm:px-8 sm:py-10'>
      <header id='overview' className='scroll-mt-6'>
        <p className='text-sm font-medium text-blue-700'>업무 현황</p>
        <h1 className='mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl'>대시보드</h1>
        <p className='mt-2 text-sm text-slate-500'>채용 공고와 기업 정보를 한눈에 관리하세요.</p>
      </header>

      <section aria-label='요약' className='grid gap-4 sm:grid-cols-3'>
        {[
          { label: '진행 중인 공고', value: '—' },
          { label: '마감 예정', value: '—' },
          { label: '등록된 기업', value: '—' },
        ].map(({ label, value }) => (
          <article key={label} className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
            <p className='text-sm font-medium text-slate-500'>{label}</p>
            <p className='mt-4 text-3xl font-semibold tracking-tight text-slate-900'>{value}</p>
          </article>
        ))}
      </section>

      <section id='jobs' className='scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8'>
        <div>
          <h2 className='text-lg font-semibold text-slate-900'>채용 공고</h2>
          <p className='mt-1 text-sm text-slate-500'>등록한 공고가 여기에 표시됩니다.</p>
        </div>
        <div className='mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center'>
          <p className='text-sm font-medium text-slate-700'>아직 등록된 공고가 없습니다.</p>
          <p className='mt-1 text-sm text-slate-500'>첫 공고를 등록하면 이곳에서 확인할 수 있어요.</p>
        </div>
      </section>

      <section id='companies' className='scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8'>
        <h2 className='text-lg font-semibold text-slate-900'>기업 관리</h2>
        <p className='mt-1 text-sm text-slate-500'>기업 정보를 모아 관리하는 공간입니다.</p>
      </section>
    </div>
  );
};

export default DashboardPage;
