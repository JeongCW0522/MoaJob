import Header from '@/shared/layouts/Header';
import { TabBar } from '@/shared/layouts/TabBar';

// 404 화면은 헤더 없이 떠야 해서 헤더를 (protected) 보다 한 단계 안쪽에 둔다. (protected) 에 두면 404 에도 헤더가 남는다.
const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='min-h-dvh bg-surface-page'>
      <Header />
      <main className='mx-auto w-full max-w-360 px-4 pt-4 pb-16 lg:px-12 lg:pt-8 lg:pb-0'>
        {children}
      </main>
      <TabBar />
    </div>
  );
};

export default layout;
