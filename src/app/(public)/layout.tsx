import Sidebar from '@/shared/layouts/Sidebar';

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='min-h-dvh bg-slate-50 lg:flex'>
      <Sidebar />
      <main className='min-w-0 flex-1'>{children}</main>
    </div>
  );
};

export default layout;
