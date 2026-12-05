import Header from '@/shared/layouts/Header';

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='min-h-dvh bg-surface-page'>
      <Header />
      <main className='mx-auto w-full max-w-360 pt-8 px-12'>{children}</main>
    </div>
  );
};

export default layout;
