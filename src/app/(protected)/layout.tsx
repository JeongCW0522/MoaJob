import Header from '@/shared/layouts/Header';

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='min-h-dvh bg-surface-page'>
      <Header />
      <main>{children}</main>
    </div>
  );
};

export default layout;
