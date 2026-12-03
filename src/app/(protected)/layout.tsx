import Header from '@/shared/layouts/Header';
import Sidebar from '@/shared/layouts/Sidebar';

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='min-h-dvh bg-surface-page lg:flex'>
      <Sidebar />
      <div className='min-w-0 flex-1'>
        <Header />
        <main>{children}</main>
      </div>
    </div>
  );
};

export default layout;
