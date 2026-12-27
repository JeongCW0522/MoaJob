import type { Metadata } from 'next';
import { SessionExpiredModal } from '@/shared/components/Modal/SessionExpiredModal';

// 로그인해야 볼 수 있어 검색 결과에 나오지 않게 한다.
export const metadata: Metadata = { robots: { index: false } };

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      {children}
      <SessionExpiredModal />
    </>
  );
};

export default layout;
